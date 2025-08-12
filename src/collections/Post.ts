import type { CollectionConfig } from 'payload'

export const Post: CollectionConfig = {
  slug: 'post',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'post',
      type: 'text',
      required: true,
    },
  ],
}
