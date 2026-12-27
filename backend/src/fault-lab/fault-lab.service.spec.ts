import { Test, TestingModule } from '@nestjs/testing';
import { FaultLabService } from './fault-lab.service';

describe('FaultLabService', () => {
  let service: FaultLabService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FaultLabService],
    }).compile();

    service = module.get<FaultLabService>(FaultLabService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
