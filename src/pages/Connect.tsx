import { useState } from 'react'
import Navigation from '../components/Navigation'
import type { Organization, Resource } from '../types/connect'

const SAMPLE_ORGANIZATIONS: Organization[] = [
  {
    id: '1',
    name: 'FIDA Kenya',
    category: 'legal',
    description: 'Federation of Women Lawyers providing free legal aid to women',
    services: ['Legal Aid', 'Court Representation', 'Legal Education', 'Advocacy'],
    county: 'Nairobi',
    contact: {
      phone: '0722 000000',
      email: 'info@fidakenya.org',
      website: 'https://fidakenya.org'
    },
    rating: 4.8,
    verified: true
  },
  {
    id: '2',
    name: 'Gender Violence Recovery Centre',
    category: 'health',
    description: 'Comprehensive medical and psychosocial support for GBV survivors',
    services: ['Medical Care', 'Counseling', 'Legal Support', 'Safe House'],
    county: 'Nairobi',
    contact: {
      phone: '0719 638006',
      address: 'Nairobi Women Hospital'
    },
    rating: 4.9,
    verified: true
  }
]

const RESOURCES: Resource[] = [
  {
    id: '1',
    title: 'GBV Hotline',
    type: 'hotline',
    description: '24/7 helpline for gender-based violence support',
    phone: '1195',
    availability: '24/7'
  },
  {
    id: '2',
    title: 'Women Enterprise Fund',
    type: 'opportunity',
    description: 'Government fund for women entrepreneurs',
    url: 'https://wef.co.ke',
    availability: 'Applications open quarterly'
  }
]

export default function Connect() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | Organization['category']>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [organizations] = useState(SAMPLE_ORGANIZATIONS)
  const [resources] = useState(RESOURCES)

  const categories = [
    { id: 'all', label: 'All', icon: '🏢' },
    { id: 'legal', label: 'Legal Aid', icon: '⚖️' },
    { id: 'health', label: 'Healthcare', icon: '🏥' },
    { id: 'ngo', label: 'NGOs', icon: '🤝' },
    { id: 'government', label: 'Government', icon: '🏛️' },
    { id: 'community', label: 'Community', icon: '👥' },
    { id: 'education', label: 'Education', icon: '🎓' }
  ]

  const filteredOrgs = organizations.filter(org => {
    const matchesCategory = selectedCategory === 'all' || org.category === selectedCategory
    const matchesSearch = org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          org.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Connect</h1>
          <p className="text-text-secondary">Find organizations and resources to support your civic journey</p>
        </div>

        {/* Emergency Resources */}
        <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">🆘 Emergency Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resources.filter(r => r.type === 'hotline').map(resource => (
              <div key={resource.id} className="bg-white/20 backdrop-blur rounded-xl p-4">
                <h3 className="font-bold">{resource.title}</h3>
                <p className="text-sm opacity-90">{resource.description}</p>
                <p className="text-2xl font-bold mt-2">{resource.phone}</p>
                <p className="text-xs opacity-75">{resource.availability}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search organizations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none mb-4"
          />
          
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`px-4 py-2 rounded-full transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-primary-purple text-white'
                    : 'bg-white text-text-secondary hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Organizations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {filteredOrgs.map(org => (
            <div key={org.id} className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-text-primary">{org.name}</h3>
                  {org.verified && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      ✓ Verified
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <div className="flex items-center">
                    <span className="text-yellow-500">⭐</span>
                    <span className="ml-1 font-bold">{org.rating}</span>
                  </div>
                </div>
              </div>
              
              <p className="text-text-secondary mb-4">{org.description}</p>
              
              <div className="mb-4">
                <p className="text-sm font-semibold text-text-primary mb-2">Services:</p>
                <div className="flex flex-wrap gap-2">
                  {org.services.map((service, idx) => (
                    <span key={idx} className="text-xs px-2 py-1 bg-primary-purple-light/20 text-primary-purple rounded-full">
                      {service}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="border-t pt-4 space-y-1">
                {org.contact.phone && (
                  <p className="text-sm text-text-secondary">📞 {org.contact.phone}</p>
                )}
                {org.contact.email && (
                  <p className="text-sm text-text-secondary">✉️ {org.contact.email}</p>
                )}
                {org.contact.website && (
                  <p className="text-sm text-text-secondary">🌐 {org.contact.website}</p>
                )}
                {org.contact.address && (
                  <p className="text-sm text-text-secondary">📍 {org.contact.address}</p>
                )}
              </div>
              
              <div className="mt-4">
                <span className="text-xs px-3 py-1 bg-secondary-gold/20 text-text-primary rounded-full">
                  {org.county}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Opportunities Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-text-primary mb-4">💼 Opportunities & Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resources.filter(r => r.type !== 'hotline').map(resource => (
              <div key={resource.id} className="border rounded-xl p-4">
                <h3 className="font-bold text-text-primary">{resource.title}</h3>
                <p className="text-sm text-text-secondary mt-1">{resource.description}</p>
                <p className="text-xs text-primary-purple mt-2">{resource.availability}</p>
                {resource.url && (
                  <a href={resource.url} className="text-sm text-primary-purple hover:underline mt-2 inline-block">
                    Learn More →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}