/*
Usar o termo SUT (System Under Test, ou Sistema Sob Teste) em um arquivo de teste 
serve para dar um nome padrão e claro à classe, função ou componente que está recebendo a verificação
*/

import { expect, describe, it, beforeEach } from "vitest";
import { RegisterUseCase } from "../register.js";
import { compare } from "bcryptjs";
import { InMemoryUsersRepository } from "../../repositories/in-memory/in-memory-users-repository.js";
import { UserAlreadyExistsError } from "../errors/user-already-exists-error.js";

let usersRepository: InMemoryUsersRepository;
let sut: RegisterUseCase;

describe("Register Use Case", () => {

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    sut = new RegisterUseCase(usersRepository);
  });

  it("it should hash user password upon registration", async () => {
    const { user } = await sut.execute({
      name: "John Doe",
      email: "johndoe@example.com",
      password: "123456",
    });

    const isPasswordCorrectlyHashed = await compare(
      "123456",
      user.password_hash,
    );

    expect(isPasswordCorrectlyHashed).toBe(true);
  });

  it("should not be able to register with an existing email", async () => {
    await sut.execute({
      name: "John Doe",
      email: "johndoe@example.com",
      password: "123456",
    });

    await expect(
      async () =>
        await sut.execute({
          name: "John Doe",
          email: "johndoe@example.com",
          password: "123456",
        }),
    ).rejects.toBeInstanceOf(UserAlreadyExistsError);
  });

  it("should be able to register", async () => {
    const { user } = await sut.execute({
      name: "John Doe",
      email: "johndoe@example.com",
      password: "123456",
    });

    expect(user.id).toEqual(expect.any(String));
  });
});
