#!/bin/bash

set -e

echo "🚀 Starting CI/CD Test Pipeline..."
echo "=================================="

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 테스트 결과 추적
BACKEND_PASSED=false
FRONTEND_PASSED=false

echo ""
echo -e "${BLUE}📦 Step 1: Building Docker images...${NC}"
docker compose -f docker-compose.test.yml build

echo ""
echo -e "${BLUE}🗄️  Step 2: Starting PostgreSQL test database...${NC}"
docker compose -f docker-compose.test.yml up -d postgres-test

echo -e "${YELLOW}⏳ Waiting for PostgreSQL to be ready...${NC}"
sleep 5

echo ""
echo -e "${BLUE}🧪 Step 3: Running Backend Tests...${NC}"
if docker compose -f docker-compose.test.yml run --rm backend-test; then
    echo -e "${GREEN}✅ Backend tests passed!${NC}"
    BACKEND_PASSED=true
else
    echo -e "${RED}❌ Backend tests failed!${NC}"
    BACKEND_PASSED=false
fi

echo ""
echo -e "${BLUE}🧪 Step 4: Running Frontend Tests...${NC}"
if docker compose -f docker-compose.test.yml run --rm frontend-test; then
    echo -e "${GREEN}✅ Frontend tests passed!${NC}"
    FRONTEND_PASSED=true
else
    echo -e "${RED}❌ Frontend tests failed!${NC}"
    FRONTEND_PASSED=false
fi

echo ""
echo -e "${BLUE}🧹 Step 5: Cleaning up...${NC}"
docker compose -f docker-compose.test.yml down --volumes

echo ""
echo "=================================="
echo "📊 Test Results Summary"
echo "=================================="
echo -e "Backend:  $([ "$BACKEND_PASSED" = true ] && echo "${GREEN}PASSED${NC}" || echo "${RED}FAILED${NC}")"
echo -e "Frontend: $([ "$FRONTEND_PASSED" = true ] && echo "${GREEN}PASSED${NC}" || echo "${RED}FAILED${NC}")"
echo ""

# 최종 결과 확인
if [ "$BACKEND_PASSED" = true ] && [ "$FRONTEND_PASSED" = true ]; then
    echo -e "${GREEN}✨ All tests passed! Ready to merge.${NC}"
    exit 0
else
    echo -e "${RED}💥 Some tests failed. Please fix before merging.${NC}"
    exit 1
fi