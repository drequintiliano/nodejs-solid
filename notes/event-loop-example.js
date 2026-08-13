// Rode com: node notes/event-loop-example.js
// Antes de rodar, tente adivinhar a ordem dos números no console.

console.log('1 - sync: início do script');

setTimeout(() => {
  console.log('6 - macrotask: setTimeout (fila de callbacks, roda por último)');
}, 0);

Promise.resolve().then(() => {
  console.log('4 - microtask: Promise.then');
});

process.nextTick(() => {
  console.log('3 - nextTick (exclusivo do Node, roda antes de qualquer microtask/Promise)');
});

async function exemploAsync() {
  console.log('2 - sync: dentro da função async, ANTES do primeiro await');
  await null; // suspende a função aqui e devolve o controle pro event loop
  console.log('5 - microtask: depois do await (o resto da async function vira uma microtask)');
}

exemploAsync();

console.log('1.5 - sync: fim do script (mas o script "termina" antes das tasks acima)');

/*
Ordem REAL observada rodando este arquivo (Node v24, "type": "module"):

  1 - sync: início do script
  2 - sync: dentro da função async, ANTES do primeiro await
  1.5 - sync: fim do script
  4 - microtask: Promise.then
  5 - microtask: depois do await
  3 - nextTick
  6 - macrotask: setTimeout

Repare que "3 - nextTick" saiu DEPOIS das microtasks (4 e 5), não antes,
mesmo tendo sido registrado antes delas no código. Isso quebra a regra
"clássica" de que process.nextTick sempre tem prioridade sobre Promises.

Por quê: este arquivo é um ES Module (por causa do "type": "module" no
package.json). O próprio carregador de módulos do Node usa Promises
internamente pra avaliar o módulo, então no NÍVEL DE TOPO de um arquivo
ESM entram microtasks extras do próprio loader, que furam a frente do
nextTick que você registrou.

Teste: mova o mesmo par (nextTick + Promise.then) para dentro de uma
função chamada via setTimeout, em vez de direto no topo do arquivo,
e a ordem clássica volta a valer: nextTick roda ANTES do Promise.then.

Moral da história: "nextTick sempre roda antes de Promise" é verdade
dentro de callbacks/funções, mas não é garantido no nível de topo de
um módulo ESM. Se seu código depende dessa ordem, não confie nela ali.
*/
