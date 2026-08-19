import { expect, describe, it, beforeEach } from "vitest";
import { InMemoryGymsRepository } from "../../repositories/in-memory/in-memory-gyms-repository.js";
import { FetchNearbyGymsUseCase } from "../fetch-nearby-gyms.js";

let gymsRepository: InMemoryGymsRepository;
let sut: FetchNearbyGymsUseCase;

describe("Fetch Nearby Gyms Use Case", () => {
  beforeEach(() => {
    gymsRepository = new InMemoryGymsRepository();
    sut = new FetchNearbyGymsUseCase(gymsRepository);
  });

  it("should be able to fetch nearby gyms", async () => {
    await gymsRepository.create({
      title: "Near Gym",
      latitude: -23.4815173,
      longitude: -46.4775552,
      description: null,
      phone: null,
    });

    await gymsRepository.create({
      title: "Far Gym",
      latitude: -23.5113256,
      longitude: -47.3372646,
      description: null,
      phone: null,
    });

    const { gyms } = await sut.execute({
      userLatitude: -23.4815173,
      userLongitude: -46.4775552,
    });

    expect(gyms).toHaveLength(1);
    expect(gyms).toEqual([
      expect.objectContaining({ title: "Near Gym" }),
    ]);
  });
});
