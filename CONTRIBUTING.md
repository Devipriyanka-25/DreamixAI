# Contributing to AIVidStudio

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Ask questions when uncertain
- Follow existing code patterns

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/your-username/aividstudio.git
   cd aividstudio
   ```
3. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```
4. **Follow the setup instructions** in [README.md](./README.md)

## Development Workflow

### Before Starting

1. Check existing issues and PRs to avoid duplicates
2. Discuss major changes in an issue first
3. Ensure you have the latest code from `main`

### Making Changes

1. **Write clean code** that follows TypeScript best practices
2. **Add comments** for complex logic
3. **Follow the existing project structure**
4. **Use type safety** - TypeScript strict mode enabled
5. **Test your changes** with `pnpm run test`
6. **Format code**: `pnpm run format`
7. **Lint**: `pnpm run lint`
8. **Type-check**: `pnpm run type-check`

### Commit Messages

Use clear, descriptive commit messages:

```
feat: add video download feature
fix: resolve generation status update bug
docs: update API documentation
refactor: simplify credit calculation logic
test: add tests for generation service
```

Prefix with:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `refactor:` Code change with no functionality change
- `test:` Adding or updating tests
- `chore:` Build, CI, dependencies

### Submitting a Pull Request

1. **Push your branch** to your fork
2. **Create a PR** on GitHub with:
   - Clear title describing changes
   - Description of what and why
   - Reference any related issues (#123)
   - Screenshots for UI changes
3. **Ensure CI passes** (all checks must be green)
4. **Request review** from maintainers
5. **Address feedback** and make requested changes

## Code Standards

### TypeScript

```typescript
// ✅ Good
interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
}

// ❌ Avoid
const user: any = { id: '123' };
```

### React Components

```typescript
// ✅ Good - functional component with types
interface VideoCardProps {
  videoId: string;
  title: string;
}

export function VideoCard({ videoId, title }: VideoCardProps) {
  return <div>{title}</div>;
}

// Component with comments for clarity
/**
 * Displays a video preview card
 * @param videoId - Unique video identifier
 * @param title - Video title
 */
```

### Error Handling

```typescript
// ✅ Good - use custom error classes
if (!user) {
  throw new NotFoundError('User not found');
}

// ❌ Avoid
if (!user) {
  throw new Error('error');
}
```

### API Endpoints

```typescript
// ✅ Good - typed, documented, error handling
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = createGenerationSchema.parse(body);
    
    const generation = await generationService.create(validatedData);
    return Response.json(generation, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
```

## Testing

Write tests for:
- New features
- Bug fixes
- Complex business logic
- API endpoints

```bash
# Run tests in watch mode during development
pnpm run test -- --watch

# Check coverage
pnpm run test -- --coverage
```

## Documentation

- Update README.md for user-facing changes
- Add JSDoc comments to functions
- Document API changes in /docs/API_DOCUMENTATION.md
- Create migration guides for breaking changes

## Need Help?

- **Questions:** Open a discussion or issue
- **Bug reports:** Include reproduction steps and environment info
- **Feature requests:** Describe use case and expected behavior

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project highlights

Thank you for contributing to AIVidStudio! 🚀
