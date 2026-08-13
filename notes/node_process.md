## O processo Node
Quando você roda node algumacoisa.js (ou o Vitest sobe um worker para rodar seus testes), o sistema operacional cria um processo: um espaço isolado de memória, com seu próprio V8 (o motor que executa JS), seu event loop, e uma área de RAM reservada só para ele. Dentro dessa RAM reservada existem duas regiões com papéis bem diferentes: stack e heap.

### Stack (pilha)
É onde vivem as chamadas de função e variáveis primitivas (number, string, boolean, referências). Funciona em LIFO (last-in, first-out) — cada vez que uma função é chamada, um "frame" é empilhado; quando ela retorna, o frame é removido.

No seu teste:
```typescript
const isPasswordCorrectlyHashed = await compare('123456', user.password_hash)
```
Quando compare() é chamada, um frame novo entra na pilha com os parâmetros '123456' e a string do hash. Quando ela termina e retorna true/false, o frame sai da pilha. Rápido, previsível, e por isso a stack é super eficiente — mas tem tamanho fixo e pequeno (por isso recursão infinita dá "Maximum call stack size exceeded").

### Heap
É onde vivem os objetos — tudo que é alocado dinamicamente e cujo tamanho não é conhecido em tempo de compilação. No seu teste:

```typescript
const registerUseCase = new RegisterUseCase({ ... })
```
Esse objeto mock ({ findByEmail, create }), a instância de RegisterUseCase, e o objeto user retornado — todos eles são alocados no heap. A stack não guarda o objeto em si, guarda só uma referência (um ponteiro) apontando pra onde ele está no heap.

É por isso que isto funciona:

```typescript
async create(data) {
  return {
    id: 'user-1',
    name: data.name,   // <- data é uma referência ao objeto no heap
    ...
  }
}
```
Você não copia o objeto data, você acessa o mesmo objeto na memória através da referência.

Por que isso importa pro seu código?

1. Objetos são passados por referência, primitivos por valor.
Isso explica bugs clássicos: se você mutar um objeto que foi passado como parâmetro, quem chamou a função também vê a mudança, porque é a mesma região do heap. É por isso que no seu RegisterUseCase.execute() é mais seguro retornar um objeto novo ({ user }) do que mutar o data recebido.

2. Garbage Collector (GC).
O heap não é infinito. O V8 tem um coletor de lixo que periodicamente varre o heap procurando objetos que não têm mais nenhuma referência viva na stack (ou em closures) e libera essa memória. Quando seu teste termina, o registerUseCase e o mock deixam de ter referências ativas → o GC libera aquela memória. É por isso que eu disse que o teste "não fica salvo em lugar nenhum": assim que a stack que o referenciava é desmontada, não sobra ponteiro nenhum apontando pra aquele objeto no heap, e o GC recolhe.

3. Memory leak em Node = objeto que nunca perde referência.
Casos comuns: um array/cache global que só cresce, um setInterval que segura closure com dados grandes, listeners de evento que nunca são removidos. Saber que "referência viva = não é coletado" é a chave pra debugar isso.

4. Closures — muito relevante no seu código com mocks.
Quando você escreve:

```typescript
async findByEmail(email: string) {
  return null;
}
``
essa função fecha (closure) sobre o escopo onde foi criada. Isso é o mesmo mecanismo que permite mocks assim funcionarem tão bem em testes — cada teste cria seu próprio escopo isolado no heap, sem vazar estado entre testes.

Como isso te deixa melhor programador
Vai te fazer parar de "mutar objeto e torcer pra dar certo" — você vai saber que está mexendo na mesma referência, não numa cópia.
Vai te ajudar a ler stack traces de erro (o "call stack" do erro é literalmente a pilha de chamadas empilhada até o momento do throw).
Vai te preparar pro próximo passo natural, que é entender o event loop — como Node lida com I/O assíncrono (tipo suas chamadas await this.usersRepository.create()) sem bloquear a thread única, usando a stack, uma fila de callbacks (microtask queue) e o heap junto. Se quiser, posso explicar isso em seguida, é o complemento natural desse assunto e explica por que async/await existe.