compile:
	npx ts-node scripts/compile.ts
test:
	npx mocha -r ts-node/register tests/unit/**/*.ts
interact:
	npx mocha -r ts-node/register tests/integration/interact.test.ts
