export interface Organization {
  id: string
  name: string
  category: 'ngo' | 'government' | 'community' | 'legal' | 'health' | 'education'
  description: string
  services: string[]
  county: string
  contact: {
    phone?: string
    email?: string
    website?: string
    address?: string
  }
  rating: number
  verified: boolean
}

export interface Resource {
  id: string
  title: string
  type: 'hotline' | 'guide' | 'service' | 'opportunity'
  description: string
  url?: string
  phone?: string
  availability: string
}