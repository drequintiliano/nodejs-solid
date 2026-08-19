/*
Usar o termo SUT (System Under Test, ou Sistema Sob Teste) em um arquivo de teste 
serve para dar um nome padrão e claro à classe, função ou componente que está recebendo a verificação
*/

import { expect, describe, it, beforeEach } from "vitest";
import { InMemoryGymsRepository } from "../../repositories/in-memory/in-memory-gyms-repository.js";
import { CreateGymUseCase } from "../create-gym.js";

let gymsRepository: InMemoryGymsRepository;
let sut: CreateGymUseCase;

describe("Create Gym Use Case", () => {

  beforeEach(async () => {
    gymsRepository = new InMemoryGymsRepository();
    sut = new CreateGymUseCase(gymsRepository);
  });

  it("it should be able create gym", async () => {
    const { gym } = await sut.execute({
      title: "Javascript Gym",
      latitude: -23.4815173,
      longitude: -46.4775552,
      description: null,
      phone: null,
    });   

    expect(gym.id).toEqual(expect.any(String));
  });
});
