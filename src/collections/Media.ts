import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  hooks: {
    afterChange: [
      async ({ req, doc }) => {
        // Queue a job to create a post with the alt text of the media
        req.payload.jobs.queue({
          task: 'createPost',
          input: {
            title: doc.alt,
          },
        })
      },
    ],
  },
  upload: true,
}
