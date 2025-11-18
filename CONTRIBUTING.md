# Contributing to Social Contract Constitution Designer

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Code of Conduct

This project adheres to a code of conduct based on respect, collaboration, and inclusivity. By participating, you agree to uphold these values.

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Create a feature branch from `main`
4. Make your changes
5. Test thoroughly
6. Submit a pull request

## Development Setup

See the [README](README.md) for detailed setup instructions.

Quick start:
```bash
npm install
npm run docker:up
npm run db:push
npm run db:seed
npm run dev
```

## Making Changes

### Code Style

- Follow TypeScript best practices
- Use ESLint and Prettier
- Write meaningful variable and function names
- Add comments for complex logic

### Commits

- Write clear, descriptive commit messages
- Use conventional commit format when possible:
  - `feat:` for new features
  - `fix:` for bug fixes
  - `docs:` for documentation
  - `test:` for tests
  - `refactor:` for refactoring

Example:
```
feat: add diff viewer component for change proposals

- Create DiffViewer component
- Add syntax highlighting
- Support side-by-side view
```

### Testing

- Add tests for new features
- Ensure existing tests pass
- Aim for high code coverage

Run tests:
```bash
npm test
```

### Pull Requests

1. Update documentation if needed
2. Add tests for new functionality
3. Ensure all tests pass
4. Update the README if adding features
5. Reference any related issues

PR template:
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Refactoring

## Testing
How have you tested this?

## Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Code follows style guidelines
- [ ] All tests passing
```

## Areas for Contribution

### High Priority
- Real-time collaboration features
- Enhanced diff visualization
- Performance optimizations
- Accessibility improvements

### Documentation
- API documentation
- User guides
- Code examples
- Tutorial videos

### Testing
- Integration tests
- E2E tests
- Performance tests
- Edge case coverage

### Features
See the [Roadmap](README.md#roadmap) in the README for planned features.

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions
- Check existing issues before creating new ones

Thank you for contributing!
