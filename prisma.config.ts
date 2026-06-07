import { defineConfig } from 'prisma/config'

export default defineConfig({
  earlyAccess: true,
  schema: 'prisma/schema.prisma',
  migrate: {
    connectionString: 'postgresql://postgres:Gagana@123@localhost:5432/taskapi',
  },
})