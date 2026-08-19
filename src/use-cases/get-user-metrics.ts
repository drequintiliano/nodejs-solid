import type { CheckIn } from "@prisma/client";
import type { CheckInsRepository } from "../repositories/check-ins-repository.js";

interface GetUserMetricsUseCaseRequest {
  userId: string; 
}

interface GetUserMetricsUseCaseResponse {
  checkInCounts: number;
}

export class GetUserMetricsUseCase {
  constructor(
    private checkInsRepository: CheckInsRepository,
  ) {}

  async execute({
    userId,    
  }: GetUserMetricsUseCaseRequest): Promise<GetUserMetricsUseCaseResponse> {
    const checkInCounts = await this.checkInsRepository.countByUserId(userId);

    return {
      checkInCounts
    };
  }
}
