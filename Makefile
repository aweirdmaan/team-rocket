.PHONY: validate lint test build help

help:
	@echo "Targets:"
	@echo "  make build      Regenerate .archon/ and interfaces/kirocrew/ from core/, and rebuild the Timeline UI"
	@echo "  make validate   Run all self-checks (generated .archon and kirocrew drift, unit tests, YAML, shellcheck, archon)"
	@echo "  make lint       Alias for validate"
	@echo "  make test       Alias for validate"

build:
	python3 scripts/build_archon.py
	python3 scripts/build_kirocrew.py
	cd interfaces/kirocrew/ui && npm ci --no-audit --no-fund && npm run build

validate:
	@bash scripts/validate.sh

lint: validate
test: validate
