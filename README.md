# App

GymPass style app.

## RFs (Requisitos funcionais)

- [ ] Deve ser possível se cadastrar;
- [ ] Deve ser possível se autenticar;
- [ ] Deve ser possível obter o perfil de um usuário logado;
- [ ] Deve ser possível obter o número de check-ins realizados pelo usuário logado;
- [ ] Deve ser possível o usuário obter seu histórico de check-ins;
- [ ] Deve ser possível o usuário buscar academias próximas;
- [ ] Deve ser possível o usuário buscar academias pelo nome;
- [ ] Deve ser possível o usuário realizar check-in em uma academia;
- [ ] Deve ser possível validar o check-in de um usuário;
- [ ] Deve ser possível cadastrar uma academia;

## RNs (Regras de negócio)

- [ ] O usuário não deve poder se cadastrar com um e-mail duplicado;
- [ ] O usuário não pode fazer 2 check-ins no mesmo dia;
- [ ] O usuário não pode fazer check-in se não estiver perto (100m) da academia;
- [ ] O check-in só pode ser validado até 20 minutos após criado;
- [ ] O check-in só pode ser validado por administradores;
- [ ] A academia só pode ser cadastrada por administradores;

## RNFs (Requisitos não-funcionais)

- [ ] A senha do usuário precisa estar criptografada;
- [ ] Os dados da aplicação precisam estar persistidos em um banco PostgreSQL;
- [ ] Todas listas de dados precisam estar paginadas com 20 itens por página;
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
