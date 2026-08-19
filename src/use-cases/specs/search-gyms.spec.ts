import { expect, describe, it, beforeEach } from "vitest";
import { SearchGymsUseCase } from "../search-gyms.js";
import { InMemoryGymsRepository } from "../../repositories/in-memory/in-memory-gyms-repository.js";

let gymsRepository: InMemoryGymsRepository;
let sut: SearchGymsUseCase;

describe("Search Gyms Use Case", () => {
  beforeEach(() => {
    gymsRepository = new InMemoryGymsRepository();
    sut = new SearchGymsUseCase(gymsRepository);
  });

  it("should be able to search for gyms", async () => {
    await gymsRepository.create({
      title: "Javascript Gym",
      latitude: -23.4815173,
      longitude: -46.4775552,
      description: null,
      phone: null,
    });

    await gymsRepository.create({
      title: "Typescript Gym",
      latitude: -23.4815173,
      longitude: -46.4775552,
      description: null,
      phone: null,
    });

    const { gyms } = await sut.execute({
      query: "Javascript Gym",
      page: 1,
    });

    expect(gyms).toHaveLength(1);
    expect(gyms).toEqual([
      expect.objectContaining({ title: "Javascript Gym" }),
    ]);
  });

  it("should be able to fetch paginated gym search", async () => {
    for (let i = 1; i <= 22; i++) {
      await gymsRepository.create({
        title: `Javascript Gym ${i}`,
        latitude: -23.4815173,
        longitude: -46.4775552,
        description: null,
        phone: null,
      });
    }

    const { gyms } = await sut.execute({
      query: "Javascript",
      page: 2,
    });

    expect(gyms).toHaveLength(2);
    expect(gyms).toEqual([
      expect.objectContaining({ title: "Javascript Gym 21" }),
      expect.objectContaining({ title: "Javascript Gym 22" }),
    ]);
  });
});
