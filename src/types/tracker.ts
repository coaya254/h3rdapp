export interface Promise {
  id: string
  title: string
  description: string
  madeBy: string // Official who made promise
  position: string // Their position
  datePromised: string
  deadline?: string
  category: 'healthcare' | 'education' | 'safety' | 'economy' | 'infrastructure' | 'governance'
  status: 'kept' | 'in-progress' | 'broken' | 'unclear'
  county?: string
  evidence?: Evidence[]
  createdAt: string
  updatedAt: string
}

export interface Evidence {
  id: string
  promiseId: string
  type: 'photo' | 'document' | 'testimony' | 'news'
  description: string
  url?: string
  submittedBy: string
  submittedAt: string
}