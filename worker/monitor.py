
import asyncio
import logging
import time

import httpx

BASE_URL = "http://127.0.0.1:4000/api"

TARGETS = {
    "auth": f"{BASE_URL}/fault-lab/auth/health",
    "payment": f"{BASE_URL}/fault-lab/payment/health",
    "notification": f"{BASE_URL}/fault-lab/notification/health",
}

DEGRADED_THRESHOLD_MS = 1000

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

logger = logging.getLogger("sentinel")


async def check_monitor(client, monitor):
    monitor_id = monitor["id"]
    name = monitor["name"]
    target_key = monitor["targetKey"]

    target_url = TARGETS.get(target_key)

    if not target_url:
        logger.warning("Unsupported target: %s", target_key)
        return

    timeout = monitor["timeoutMs"] / 1000

    started = time.perf_counter()

    status_code = None
    error_message = None

    try:
        response = await client.get(
            target_url,
            timeout=timeout,
        )

        response_time = round(
            (time.perf_counter() - started) * 1000
        )

        status_code = response.status_code

        if not response.is_success:
            status = "DOWN"
            error_message = f"HTTP {status_code}"

        elif response_time > DEGRADED_THRESHOLD_MS:
            status = "DEGRADED"

        else:
            status = "UP"

    except httpx.TimeoutException:
        status = "DOWN"
        error_message = "Request timed out"

        response_time = round(
            (time.perf_counter() - started) * 1000
        )

    except httpx.RequestError as exc:
        status = "DOWN"
        error_message = str(exc)[:1000]

        response_time = round(
            (time.perf_counter() - started) * 1000
        )

    payload = {
        "status": status,
        "responseTimeMs": response_time,
        "statusCode": status_code,
        "errorMessage": error_message,
    }

    try:
        result = await client.post(
            f"{BASE_URL}/monitors/{monitor_id}/checks",
            json=payload,
        )

        result.raise_for_status()

        logger.info(
            "%s | %s | %s ms | HTTP %s",
            name,
            status,
            response_time,
            status_code,
        )

    except httpx.HTTPError as exc:
        logger.error(
            "Could not store result for %s: %s",
            name,
            exc,
        )


async def run_worker():
    next_check = {}

    logger.info("Sentinel monitoring worker started")

    async with httpx.AsyncClient(
        timeout=10.0,
        follow_redirects=False,
        trust_env=False,
    ) as client:

        while True:
            try:
                response = await client.get(
                    f"{BASE_URL}/monitors"
                )

                response.raise_for_status()

                monitors = response.json()
                now = time.monotonic()
                jobs = []

                active_ids = {
                    m["id"]
                    for m in monitors
                    if m["isActive"]
                }

                next_check = {
                    key: value
                    for key, value in next_check.items()
                    if key in active_ids
                }

                for monitor in monitors:
                    if not monitor["isActive"]:
                        continue

                    monitor_id = monitor["id"]

                    if now >= next_check.get(monitor_id, 0):
                        jobs.append(
                            check_monitor(client, monitor)
                        )

                        next_check[monitor_id] = (
                            now + monitor["intervalSeconds"]
                        )

                if jobs:
                    await asyncio.gather(*jobs)

            except httpx.HTTPError as exc:
                logger.error("Backend unavailable: %s", exc)

            await asyncio.sleep(1)


if __name__ == "__main__":
    try:
        asyncio.run(run_worker())

    except KeyboardInterrupt:
        logger.info("Sentinel worker stopped")
