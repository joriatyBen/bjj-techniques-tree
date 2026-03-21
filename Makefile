APP_NAME    := bjj-techniques
REGISTRY    ?= ghcr.io/joriatyben/bjj-techniques-tree
TAG         ?= latest
IMAGE       := $(REGISTRY)/$(APP_NAME):$(TAG)
NAMESPACE   ?= default

.PHONY: build push deploy rollout-status undeploy all

build:
	docker build -t $(IMAGE) .

push:
	docker push $(IMAGE)

deploy:
	kubectl apply -f k8s/ -n $(NAMESPACE)

rollout-status:
	kubectl rollout status deployment/$(APP_NAME) -n $(NAMESPACE)

undeploy:
	kubectl delete -f k8s/ -n $(NAMESPACE)

all: build push deploy rollout-status
