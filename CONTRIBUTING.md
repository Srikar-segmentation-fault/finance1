# Contributing to Finance Backend

Thank you for considering contributing to this project! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Git
- A code editor (VS Code recommended)

### Setup Development Environment

1. Fork the repository on GitHub

2. Clone your fork:
```bash
git clone https://github.com/YOUR_USERNAME/finance1.git
cd finance1/finance-backend
```

3. Add upstream remote:
```bash
git remote add upstream https://github.com/Srikar-segmentation-fault/finance1.git
```

4. Install dependencies:
```bash
npm install
```

5. Create environment file:
```bash
cp .env.example .env
```

6. Start development server:
```bash
npm start
```

7. Run tests:
```bash
npm test
```

## Development Workflow

### 1. Create a Branch

Always create a new branch for your work:

```bash
# Update your main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/bug-description
```

### 2. Make Changes

- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation if needed

### 3. Test Your Changes

```bash
# Run all tests
npm test

# Test manually using the dashboard
npm start
# Visit http://localhost:3000
```

### 4. Commit Your Changes

Write clear, descriptive commit messages:

```bash
git add .
git commit -m "feat: add user profile endpoint"

# Or for bug fixes
git commit -m "fix: resolve authentication token expiry issue"
```

**Commit Message Format:**

```
<type>: <subject>

<body (optional)>

<footer (optional)>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### 5. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 6. Create Pull Request

1. Go to your fork on GitHub
2. Click "New Pull Request"
3. Select your branch
4. Fill in the PR template
5. Submit the pull request

## Coding Standards

### JavaScript Style Guide

- Use ES6+ features
- Use `const` and `let`, avoid `var`
- Use arrow functions where appropriate
- Use template literals for string interpolation
- Use async/await instead of callbacks
- Add semicolons at the end of statements

### Code Organization

```javascript
// 1. Imports
const express = require('express');
const { authenticate } = require('../middleware/auth');

// 2. Constants
const MAX_LIMIT = 100;

// 3. Helper functions
function formatDate(date) {
  // ...
}

// 4. Route handlers
async function getRecords(req, res) {
  // ...
}

// 5. Exports
module.exports = { getRecords };
```

### Naming Conventions

- **Variables/Functions**: camelCase (`getUserById`, `totalAmount`)
- **Constants**: UPPER_SNAKE_CASE (`JWT_SECRET`, `MAX_LIMIT`)
- **Classes**: PascalCase (`UserController`, `DatabaseManager`)
- **Files**: kebab-case (`auth-middleware.js`, `user-routes.js`)

### Error Handling

Always handle errors properly:

```javascript
// Good
try {
  const result = await someAsyncOperation();
  return res.json({ data: result });
} catch (error) {
  console.error('Operation failed:', error);
  return res.status(500).json({ error: 'Internal server error' });
}

// Bad
const result = await someAsyncOperation(); // No error handling
```

### API Response Format

Maintain consistent response formats:

```javascript
// Success
res.json({
  message: 'Operation successful',
  data: { ... }
});

// Error
res.status(400).json({
  error: 'Validation failed',
  message: 'Detailed error message',
  details: ['Field-specific errors']
});
```

## Testing

### Writing Tests

Add tests for new features:

```javascript
// Example test structure
describe('User Authentication', () => {
  it('should login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'password123' });
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });

  it('should reject invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'wrong' });
    
    expect(response.status).toBe(401);
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
node tests/specific-test.js

# Run with verbose output
npm test -- --verbose
```

### Test Coverage

Aim for:
- 80%+ code coverage
- All critical paths tested
- Edge cases covered
- Error scenarios tested

## Pull Request Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] No console.log statements (use proper logging)
- [ ] No commented-out code
- [ ] Commit messages are clear

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How has this been tested?

## Checklist
- [ ] Tests pass
- [ ] Documentation updated
- [ ] Code follows style guide
```

### Review Process

1. Maintainer reviews your PR
2. Address any feedback
3. Make requested changes
4. Push updates to your branch
5. PR is merged when approved

## Reporting Bugs

### Before Reporting

- Check existing issues
- Verify it's reproducible
- Test on latest version

### Bug Report Template

```markdown
**Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- OS: [e.g., Windows 10]
- Node.js version: [e.g., 18.16.0]
- Browser: [e.g., Chrome 120]

**Additional Context**
Screenshots, logs, etc.
```

## Suggesting Features

### Feature Request Template

```markdown
**Feature Description**
Clear description of the feature

**Use Case**
Why is this feature needed?

**Proposed Solution**
How should it work?

**Alternatives Considered**
Other approaches you've thought about

**Additional Context**
Mockups, examples, etc.
```

## Documentation

### When to Update Documentation

- Adding new endpoints
- Changing API behavior
- Adding configuration options
- Fixing bugs that affect usage

### Documentation Files

- `README.md`: Overview and quick start
- `API.md`: Complete API reference
- `DEPLOYMENT.md`: Deployment instructions
- `CONTRIBUTING.md`: This file

## Code Review Guidelines

### For Contributors

- Be open to feedback
- Explain your reasoning
- Ask questions if unclear
- Be patient during review

### For Reviewers

- Be constructive and kind
- Explain the "why" behind suggestions
- Approve when ready
- Thank contributors

## Getting Help

- Open an issue for questions
- Check existing documentation
- Review closed issues for similar problems
- Contact maintainers if needed

## Recognition

Contributors will be:
- Listed in release notes
- Mentioned in README (for significant contributions)
- Thanked in commit messages

## License

By contributing, you agree that your contributions will be licensed under the ISC License.

---

Thank you for contributing! 🎉
