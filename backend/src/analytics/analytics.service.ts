
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  AnalyticsQueryDto,
  AnalyticsWindow,
} from './dto/analytics-query.dto';

@Injectable()
export class AnalyticsService {
  private readonly sloTarget = 99.9;

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  private getTimeRange(query: AnalyticsQueryDto) {
    const hours = {
      [AnalyticsWindow.ONE_HOUR]: 1,
      [AnalyticsWindow.ONE_DAY]: 24,
      [AnalyticsWindow.SEVEN_DAYS]: 168,
      [AnalyticsWindow.THIRTY_DAYS]: 720,
    };

    const window =
      query.window ?? AnalyticsWindow.ONE_DAY;

    const end = new Date();

    const start = new Date(
      end.getTime() - hours[window] * 3600000,
    );

    return { start, end, window };
  }

  private round(
    value: number | null,
    decimals = 2,
  ): number | null {
    if (value === null) return null;

    return Number(value.toFixed(decimals));
  }

  async getServices(query: AnalyticsQueryDto) {
    const { start, end, window } =
      this.getTimeRange(query);

    const rows = await this.dataSource.query(
      `
      SELECT
        m.id AS "monitorId",
        m.name,
        m."targetKey",
        m."isActive",

        COUNT(h.id)::int AS "totalChecks",

        COUNT(h.id) FILTER (
          WHERE h.status = 'UP'
        )::int AS "healthyChecks",

        COUNT(h.id) FILTER (
          WHERE h.status = 'DOWN'
        )::int AS "failedChecks",

        COUNT(h.id) FILTER (
          WHERE h.status = 'DEGRADED'
        )::int AS "degradedChecks",

        AVG(h."responseTimeMs") FILTER (
          WHERE h.status IN ('UP', 'DEGRADED')
        ) AS "averageLatencyMs",

        PERCENTILE_CONT(0.50) WITHIN GROUP (
          ORDER BY h."responseTimeMs"
        ) FILTER (
          WHERE h.status IN ('UP', 'DEGRADED')
        ) AS "p50LatencyMs",

        PERCENTILE_CONT(0.95) WITHIN GROUP (
          ORDER BY h."responseTimeMs"
        ) FILTER (
          WHERE h.status IN ('UP', 'DEGRADED')
        ) AS "p95LatencyMs",

        PERCENTILE_CONT(0.99) WITHIN GROUP (
          ORDER BY h."responseTimeMs"
        ) FILTER (
          WHERE h.status IN ('UP', 'DEGRADED')
        ) AS "p99LatencyMs",

        MAX(h."checkedAt") AS "lastCheckedAt"

      FROM monitors m

      LEFT JOIN health_checks h
        ON m.id = h."monitorId"
        AND h."checkedAt" >= $1
        AND h."checkedAt" <= $2

      WHERE ($3::uuid IS NULL OR m.id = $3)

      GROUP BY m.id, m.name,
        m."targetKey", m."isActive"

      ORDER BY m.name
      `,
      [start, end, query.monitorId ?? null],
    );

    const services = rows.map((row) => {
      const total = Number(row.totalChecks);
      const failed = Number(row.failedChecks);
      const degraded = Number(row.degradedChecks);

      const availability =
        total > 0
          ? ((total - failed) / total) * 100
          : null;

      const latency = (value: unknown) =>
        value == null
          ? null
          : this.round(Number(value));

      return {
        monitorId: row.monitorId,
        name: row.name,
        targetKey: row.targetKey,
        isActive: row.isActive,

        totalChecks: total,
        healthyChecks: Number(row.healthyChecks),
        failedChecks: failed,
        degradedChecks: degraded,

        availabilityPercentage:
          this.round(availability, 4),

        failureRatePercentage:
          total > 0
            ? this.round(failed / total * 100, 4)
            : null,

        degradationRatePercentage:
          total > 0
            ? this.round(degraded / total * 100, 4)
            : null,

        averageLatencyMs:
          latency(row.averageLatencyMs),

        p50LatencyMs: latency(row.p50LatencyMs),
        p95LatencyMs: latency(row.p95LatencyMs),
        p99LatencyMs: latency(row.p99LatencyMs),

        lastCheckedAt: row.lastCheckedAt,
      };
    });

    return {
      window,
      start,
      end,
      services,
    };
  }

  async getOverview(query: AnalyticsQueryDto) {
    const result = await this.getServices(query);

    const totalChecks = result.services.reduce(
      (sum, s) => sum + s.totalChecks,
      0,
    );

    const failedChecks = result.services.reduce(
      (sum, s) => sum + s.failedChecks,
      0,
    );

    const degradedChecks = result.services.reduce(
      (sum, s) => sum + s.degradedChecks,
      0,
    );

    return {
      window: result.window,
      start: result.start,
      end: result.end,

      totalServices: result.services.length,

      activeServices: result.services.filter(
        (s) => s.isActive,
      ).length,

      totalChecks,
      failedChecks,
      degradedChecks,

      availabilityPercentage:
        totalChecks > 0
          ? this.round(
              (totalChecks - failedChecks) /
                totalChecks * 100,
              4,
            )
          : null,

      servicesWithoutData:
        result.services.filter(
          (s) => s.totalChecks === 0,
        ).length,
    };
  }

  async getSlo(query: AnalyticsQueryDto) {
    const result = await this.getServices(query);

    return {
      window: result.window,
      targetAvailability: this.sloTarget,

      services: result.services.map((service) => {
        const total = service.totalChecks;
        const failed = service.failedChecks;

        const budget =
          total * ((100 - this.sloTarget) / 100);

        const remaining =
          Math.max(0, budget - failed);

        return {
          monitorId: service.monitorId,
          name: service.name,

          targetAvailability: this.sloTarget,

          actualAvailability:
            service.availabilityPercentage,

          sloMet:
            total === 0
              ? null
              : failed <= budget + 1e-9,

          allowedFailedChecks:
            Math.floor(budget + 1e-9),

          actualFailedChecks: failed,

          errorBudgetConsumedPercentage:
            budget > 0
              ? this.round(failed / budget * 100)
              : null,

          errorBudgetRemainingPercentage:
            budget > 0
              ? this.round(remaining / budget * 100)
              : null,
        };
      }),
    };
  }

  async getLatency(query: AnalyticsQueryDto) {
    const { start, end, window } =
      this.getTimeRange(query);

    const bucket =
      window === AnalyticsWindow.ONE_HOUR
        ? 'minute'
        : window === AnalyticsWindow.ONE_DAY
          ? 'hour'
          : 'day';

    const rows = await this.dataSource.query(
      `
      SELECT
        DATE_TRUNC(
          $4::text, h."checkedAt", 'UTC'
        ) AS "timestamp",

        m.id AS "monitorId",
        m.name,

        COUNT(h.id)::int AS "totalChecks",

        AVG(h."responseTimeMs") FILTER (
          WHERE h.status IN ('UP', 'DEGRADED')
        ) AS "averageLatencyMs",

        PERCENTILE_CONT(0.95) WITHIN GROUP (
          ORDER BY h."responseTimeMs"
        ) FILTER (
          WHERE h.status IN ('UP', 'DEGRADED')
        ) AS "p95LatencyMs"

      FROM health_checks h

      JOIN monitors m
        ON m.id = h."monitorId"

      WHERE h."checkedAt" >= $1
        AND h."checkedAt" <= $2
        AND ($3::uuid IS NULL OR m.id = $3)

      GROUP BY 1, m.id, m.name
      ORDER BY 1, m.name
      `,
      [start, end, query.monitorId ?? null, bucket],
    );

    return {
      window,
      bucket,
      data: rows.map((row) => ({
        ...row,
        averageLatencyMs:
          row.averageLatencyMs == null
            ? null
            : this.round(Number(row.averageLatencyMs)),

        p95LatencyMs:
          row.p95LatencyMs == null
            ? null
            : this.round(Number(row.p95LatencyMs)),
      })),
    };
  }

  async getIncidents(query: AnalyticsQueryDto) {
    const { start, end, window } =
      this.getTimeRange(query);

    const [row] = await this.dataSource.query(
      `
      SELECT
        COUNT(*)::int AS "totalIncidents",

        COUNT(*) FILTER (
          WHERE status IN ('OPEN', 'INVESTIGATING')
        )::int AS "activeIncidents",

        COUNT(*) FILTER (
          WHERE status = 'RESOLVED'
        )::int AS "resolvedIncidents",

        AVG(
          EXTRACT(
            EPOCH FROM ("resolvedAt" - "startedAt")
          )
        ) FILTER (
          WHERE status = 'RESOLVED'
          AND "resolvedAt" IS NOT NULL
        ) AS "mttrSeconds"

      FROM incidents

      WHERE "startedAt" >= $1
        AND "startedAt" <= $2
        AND (
          $3::uuid IS NULL
          OR "monitorId" = $3
        )
      `,
      [start, end, query.monitorId ?? null],
    );

    return {
      window,
      totalIncidents: Number(row.totalIncidents),
      activeIncidents: Number(row.activeIncidents),
      resolvedIncidents: Number(row.resolvedIncidents),

      meanTimeToRecoverySeconds:
        row.mttrSeconds == null
          ? null
          : Math.round(Number(row.mttrSeconds)),
    };
  }
}
