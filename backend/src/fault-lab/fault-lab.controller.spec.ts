import { Test, TestingModule } from '@nestjs/testing';
import { FaultLabController } from './fault-lab.controller';

describe('FaultLabController', () => {
  let controller: FaultLabController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FaultLabController],
    }).compile();

    controller = module.get<FaultLabController>(FaultLabController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
