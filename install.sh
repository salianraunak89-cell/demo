#!/bin/bash

# DevOps Excellence Scanner Installation Script
echo "🚀 DevOps Excellence Scanner Installation"
echo "==========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Node.js is installed
check_nodejs() {
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        echo -e "${GREEN}✓${NC} Node.js is installed: ${NODE_VERSION}"
        
        # Check if version is 16 or higher
        MAJOR_VERSION=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
        if [ "$MAJOR_VERSION" -lt 16 ]; then
            echo -e "${YELLOW}⚠${NC} Node.js version 16+ is recommended. Current: ${NODE_VERSION}"
        fi
    else
        echo -e "${RED}✗${NC} Node.js is not installed"
        echo "Please install Node.js 16+ from https://nodejs.org/"
        exit 1
    fi
}

# Check if npm is installed
check_npm() {
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        echo -e "${GREEN}✓${NC} npm is installed: ${NPM_VERSION}"
    else
        echo -e "${RED}✗${NC} npm is not installed"
        echo "Please install npm"
        exit 1
    fi
}

# Install project dependencies
install_dependencies() {
    echo -e "\n${BLUE}📦 Installing project dependencies...${NC}"
    
    # Install root dependencies
    npm install
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} Root dependencies installed"
    else
        echo -e "${RED}✗${NC} Failed to install root dependencies"
        exit 1
    fi
    
    # Install backend dependencies
    echo "Installing backend dependencies..."
    cd backend && npm install
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} Backend dependencies installed"
    else
        echo -e "${RED}✗${NC} Failed to install backend dependencies"
        exit 1
    fi
    cd ..
    
    # Install frontend dependencies
    echo "Installing frontend dependencies..."
    cd frontend && npm install
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} Frontend dependencies installed"
    else
        echo -e "${RED}✗${NC} Failed to install frontend dependencies"
        exit 1
    fi
    cd ..
}

# Check and optionally install security tools
install_security_tools() {
    echo -e "\n${BLUE}🔧 Checking security tools...${NC}"
    
    # Check Python and pip for Python tools
    if command -v python3 &> /dev/null && command -v pip3 &> /dev/null; then
        echo -e "${GREEN}✓${NC} Python3 and pip3 available"
        
        read -p "Install Semgrep and Bandit (Python security tools)? [y/N]: " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "Installing Semgrep..."
            pip3 install semgrep
            echo "Installing Bandit..."
            pip3 install bandit
            echo -e "${GREEN}✓${NC} Python security tools installed"
        fi
    else
        echo -e "${YELLOW}⚠${NC} Python3/pip3 not available - skipping Python security tools"
    fi
    
    # Check Go for Gosec
    if command -v go &> /dev/null; then
        echo -e "${GREEN}✓${NC} Go available"
        
        read -p "Install Gosec (Go security tool)? [y/N]: " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "Installing Gosec..."
            go install github.com/securecodewarrior/gosec/v2/cmd/gosec@latest
            echo -e "${GREEN}✓${NC} Gosec installed"
        fi
    else
        echo -e "${YELLOW}⚠${NC} Go not available - skipping Gosec"
    fi
    
    # Check Ruby for Brakeman
    if command -v ruby &> /dev/null && command -v gem &> /dev/null; then
        echo -e "${GREEN}✓${NC} Ruby and gem available"
        
        read -p "Install Brakeman (Ruby security tool)? [y/N]: " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "Installing Brakeman..."
            gem install brakeman
            echo -e "${GREEN}✓${NC} Brakeman installed"
        fi
    else
        echo -e "${YELLOW}⚠${NC} Ruby/gem not available - skipping Brakeman"
    fi
    
    # ESLint security plugins (always install with npm)
    read -p "Install ESLint security plugins globally? [y/N]: " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Installing ESLint security plugins..."
        npm install -g eslint eslint-plugin-security eslint-plugin-node
        echo -e "${GREEN}✓${NC} ESLint security plugins installed"
    fi
}

# Setup environment file
setup_environment() {
    echo -e "\n${BLUE}⚙️ Setting up environment...${NC}"
    
    if [ ! -f "backend/.env" ]; then
        if [ -f "backend/.env.example" ]; then
            cp backend/.env.example backend/.env
            echo -e "${GREEN}✓${NC} Environment file created from template"
        else
            # Create basic .env file
            cat > backend/.env << EOF
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
EOF
            echo -e "${GREEN}✓${NC} Basic environment file created"
        fi
    else
        echo -e "${YELLOW}⚠${NC} Environment file already exists"
    fi
}

# Make CLI executable
setup_cli() {
    echo -e "\n${BLUE}🖥️ Setting up CLI...${NC}"
    
    chmod +x cli.js
    echo -e "${GREEN}✓${NC} CLI script made executable"
    
    # Add to PATH if requested
    read -p "Add CLI to PATH for global access? [y/N]: " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        npm link
        echo -e "${GREEN}✓${NC} CLI linked globally - you can now use 'devops-scanner' command"
    fi
}

# Run tests
run_tests() {
    echo -e "\n${BLUE}🧪 Running basic tests...${NC}"
    
    # Test the CLI
    echo "Testing CLI scanner..."
    node cli.js tools &> /dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} CLI is working"
    else
        echo -e "${YELLOW}⚠${NC} CLI test had issues (may be normal)"
    fi
}

# Main installation flow
main() {
    echo "Starting installation process..."
    echo
    
    # System checks
    check_nodejs
    check_npm
    
    # Install dependencies
    install_dependencies
    
    # Setup environment
    setup_environment
    
    # Setup CLI
    setup_cli
    
    # Security tools (optional)
    echo -e "\n${BLUE}🔐 Security Tools Setup${NC}"
    read -p "Do you want to install external security scanning tools? [y/N]: " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        install_security_tools
    else
        echo "Skipping security tools installation. You can install them later."
    fi
    
    # Run basic tests
    run_tests
    
    # Installation complete
    echo
    echo -e "${GREEN}🎉 Installation Complete!${NC}"
    echo "==========================================="
    echo
    echo -e "${BLUE}Getting Started:${NC}"
    echo "1. Start the web application:"
    echo "   npm run dev"
    echo
    echo "2. Or use the CLI to scan a project:"
    echo "   node cli.js scan /path/to/your/project"
    echo "   npm run scan /path/to/your/project"
    echo
    echo "3. Check available security tools:"
    echo "   npm run tools"
    echo
    echo "4. For help:"
    echo "   node cli.js --help"
    echo
    echo -e "${BLUE}Web Interface:${NC}"
    echo "- Backend API: http://localhost:3001"
    echo "- Frontend Dashboard: http://localhost:3000"
    echo
    echo -e "${BLUE}Documentation:${NC}"
    echo "- See README.md for detailed usage instructions"
    echo "- Example: node cli.js scan . --output report.json"
    echo
    echo "Happy scanning! 🔍"
}

# Run main function
main "$@"