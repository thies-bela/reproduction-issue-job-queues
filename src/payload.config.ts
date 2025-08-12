// storage-adapter-import-placeholder
import { postgresAdapter } from '@payloadcms/db-postgres'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig, TaskConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Post } from './collections/Post'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Post],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  jobs: {
    tasks: [
      {
        retries: 2,

        slug: 'createPost',
        inputSchema: [
          {
            name: 'title',
            type: 'text',
            required: true,
          },
        ],
        outputSchema: [
          {
            name: 'postID',
            type: 'text',
            required: true,
          },
        ],
        handler: async ({ input, req }) => {
          const newPost = await req.payload.create({
            collection: 'post',
            req,
            data: {
              post: input.title,
            },
          })
          return {
            output: {
              postID: String(newPost.id),
            },
          }
        },
      } as TaskConfig<'createPost'>,
      {
        retries: 2,
        slug: 'logMessage',
        schedule: [
          {
            cron: '* * * * *',
            queue: 'default',
          },
        ],
        outputSchema: [
          {
            name: 'message',
            type: 'text',
            required: true,
          },
        ],
        handler: async ({ input, req }) => {
          console.log('local test')
          return {
            output: {
              message: `New message`,
            },
          }
        },
      } as TaskConfig<'logMessage'>,
    ],
    autoRun: [
      {
        cron: '* * * * *',
        limit: 100,
        queue: 'default',
      },
    ],
  },
  sharp,
  plugins: [payloadCloudPlugin()],
})
