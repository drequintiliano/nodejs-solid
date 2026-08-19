import type { FastifyRequest, FastifyReply } from "fastify";
import z from "zod";
import { InvalidCredentialsError } from "../../use-cases/errors/invalid-credentials-error.js";
import { makeAuthenticatecateUseCase } from "../../use-cases/factories/make-authenticate-use-case.js";

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const authenticateBodySchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
  });

  const { email, password } = authenticateBodySchema.parse(request.body);

  try {
    const authenticateUseCase = makeAuthenticatecateUseCase();

    await authenticateUseCase.execute({ email, password });
  } catch (error) {
    if (error instanceof InvalidCredentialsError) {
      return reply.status(400).send({ error: error.message });
    }

    throw error;
  }

  return reply.status(200).send();
}