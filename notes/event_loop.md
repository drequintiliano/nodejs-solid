## O Event Loop
JavaScript no Node roda numa única thread — só uma stack de chamadas, como vimos antes. Se fosse só isso, qualquer operação lenta (ler um arquivo, esperar resposta do banco, esperar a rede) travaria o processo inteiro. O event loop existe pra resolver exatamente esse problema: permitir I/O assíncrono sem thread extra pra cada operação.

Tem 4 peças no jogo:

Call stack — o que já vimos, onde o código síncrono executa agora.
APIs do Node/libuv — camada em C++ por baixo do V8 que lida com I/O real (disco, rede, timers, banco de dados) usando threads do sistema operacional por trás dos panos.
Filas de callback — onde resultados prontos esperam pra voltar pro seu código. Duas principais: a microtask queue (Promises, async/await) e a macrotask queue (setTimeout, I/O callbacks, setImmediate).
O loop em si — um laço infinito que fica perguntando: "a call stack está vazia? então tira o próximo item da microtask queue (esvazia ela toda) e só depois pega um item da macrotask queue."


### Rastreando isso no seu register.ts

async execute({ name, email, password }) {
  const password_hash = await hash(password, 6);
  const userWithSameEmail = await this.usersRepository.findByEmail(email);
  if (userWithSameEmail) throw new UserAlreadyExistsError();
  const user = await this.usersRepository.create({ name, email, password_hash });
  return { user };
}

### Passo a passo real:

1. execute() é chamada → um frame entra na stack.
2. hash(password, 6) é bcrypt — hashing é CPU-intensivo, então o bcryptjs delega isso pra fora da thread principal (via libuv/worker). A função retorna uma Promise imediatamente e o await devolve o controle pro event loop — o frame de execute() não fica travado ocupando a stack, ele é "suspenso".
3. Enquanto isso, a stack fica livre pra fazer outras coisas (no seu teste, é rápido demais pra perceber, mas em produção, o servidor pode atender outra requisição nesse intervalo).
4. Quando o hash termina, o resultado vai pra microtask queue. Assim que a stack esvaziar, o loop pega esse resultado e retoma execute() exatamente de onde parou — como se fosse mágica, mas é só o motor guardando o "estado" da função suspensa (isso se chama uma continuation).
5. Mesma coisa se repete em this.usersRepository.findByEmail(email) — no seu teste é um mock instantâneo, mas na vida real seria uma query de rede pro Postgres, que pode levar milissegundos, e nesse tempo o Node está livre atendendo outros pedidos.
6. Só depois de tudo resolvido, o return { user } empilha o valor final e a Promise da execute() inteira resolve.

### Por que isso é o "complemento natural" do stack/heap

- O objeto da Promise (o { user }, o estado suspenso da função) vive no heap.
- Cada retomada de await empilha um novo frame na stack, roda até o próximo await ou return, e desempilha de novo.
- É por isso que um erro dentro de um async function te dá um stack trace "estranho" às vezes — o motor reconstrói a pilha de chamadas assíncronas artificialmente, porque a stack real de execução já foi destruída e reconstruída várias vezes no meio do caminho.

### O que isso muda na prática pro seu código

1. Nunca bloqueie a thread com código síncrono pesado. Se você trocasse bcryptjs (que é JS puro, síncrono e pode travar o event loop em textos longos) por bcrypt (native, C++, non-blocking) isso teria impacto real de performance sob carga — o event loop fica livre em vez de travado calculando hash.
1. Promise.all existe porque múltiplos await sequenciais desperdiçam tempo de espera. No seu execute(), se findByEmail e algo mais não dependessem um do outro, dar await um de cada vez é desperdício — cada um "cede o controle" e espera sua vez de voltar, mesmo que pudessem rodar em paralelo.
3. Ordem de execução com múltiplos await pode te surpreender se você não entender que cada await é um ponto de suspensão real, não só sintaxe bonita pra .then().
