.PHONY: install dev build preview test test-e2e lint

install:
	npm install

dev:
	npm run dev

build:
	npm run build

preview:
	npm run preview

test:
	npm run test

test-e2e:
	npm run test:e2e

lint:
	npm run lint
