import { Test, TestingModule } from '@nestjs/testing';
import { IncidentEngineService } from './incident-engine.service';

describe('IncidentEngineService', () => {
  let service: IncidentEngineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [IncidentEngineService],
    }).compile();

    service = module.get<IncidentEngineService>(IncidentEngineService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
