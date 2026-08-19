# App

GymPass style app.

## RFs (Requisitos funcionais)

- [x] Deve ser possível se cadastrar;
- [x] Deve ser possível se autenticar;
- [x] Deve ser possível obter o perfil de um usuário logado;
- [x] Deve ser possível obter o número de check-ins realizados pelo usuário logado;
- [x] Deve ser possível o usuário obter seu histórico de check-ins;
- [x] Deve ser possível o usuário buscar academias próximas (até 10km);
- [x] Deve ser possível o usuário buscar academias pelo nome;
- [x] Deve ser possível o usuário realizar check-in em uma academia;
- [x] Deve ser possível validar o check-in de um usuário;
- [x] Deve ser possível cadastrar uma academia;

## RNs (Regras de negócio)

- [x] O usuário não deve poder se cadastrar com um e-mail duplicado;
- [x] O usuário não pode fazer 2 check-ins no mesmo dia;
- [x] O usuário não pode fazer check-in se não estiver perto (100m) da academia;
- [x] O check-in só pode ser validado até 20 minutos após criado;
- [ ] O check-in só pode ser validado por administradores;
- [ ] A academia só pode ser cadastrada por administradores;

## RNFs (Requisitos não-funcionais)

- [x] A senha do usuário precisa estar criptografada;
- [x] Os dados da aplicação precisam estar persistidos em um banco PostgreSQL;
- [x] Todas listas de dados precisam estar paginadas com 20 itens por página;
- [ ] O usuário deve ser identificado por um JWT (JSON Web Token);


---------------------------------------------------------------------------------------------------

## SOLID

- S - 
- O - 
- L - 
- I - 
### D - Dependency Inversion Principle

- Exemplo ruim sem (DIP)
```typescript
class MySQLDatabase {
  save(data: string): void {
    console.log("Salvando no MySQL:", data);
  }
}

class PedidoService {
  private database = new MySQLDatabase(); // Acoplamento forte!

  efetuarPedido(pedido: string): void {
    this.database.save(pedido);
  }
}
```

- Exemplo Correto
```typescript
// 1. A Abstração (Interface)
interface IDatabase {
  save(data: string): void;
}

// 2. Detalhe de baixo nível implementando a abstração
class MySQLDatabase implements IDatabase {
  save(data: string): void {
    console.log("Salvando no MySQL:", data);
  }
}

class MongoDatabase implements IDatabase {
  save(data: string): void {
    console.log("Salvando no MongoDB:", data);
  }
}

// 3. Módulo de alto nível depende da abstração (Injeção via construtor)
class PedidoService {
  constructor(private database: IDatabase) {} // Depende de IDatabase, não de uma classe concreta

  efetuarPedido(pedido: string): void {
    this.database.save(pedido);
  }
}

// 4. Uso prático
const bancoMySQL = new MySQLDatabase();
const servico = new PedidoService(bancoMySQL);
servico.efetuarPedido("Livro TypeScript");
```

---------------------------------------------------------------------------------------------------

## TDD - Test Driven Development

Se voce desenvolve o teste de uma regra de negócio primeiro, o teste te ajuda a garantir que uma funcionalidade esteja atendendo ao requisito.
No caso de features de umas regras mais complexas.

- 1. A primeira etapa do TDD é o que nós chamamos de RED, o estado RED significa erro no teste.
- 2. O próximo estado que nos vamos buscar se chama GREEN, codar o minimo possível para que o teste passe.
- 3. Para só então depois ter o terceiro estado de momento que se chama REFACTOR.

O teste unitario precisa ser mais especificio possível.
