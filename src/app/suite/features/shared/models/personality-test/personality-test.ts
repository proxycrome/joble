export interface PersonalityTestResult {
  _id?: string
  userID?: string
  oceanTestResult?: OceanTestResult
  animalTestResult?: AnimalTestResult
  discTestResult?: DiscTestResult
  createdAt?: string
  __v?: number
}

export interface OceanTestResult {
  score: number
  finalResult: string
  elementImg: string
  personalitySummary: string
}

export interface AnimalTestResult {
  animalImg: string
  animalName: string
}

export interface DiscTestResult {
  Dominance: string
  Conscientiousness: string
  Influence: string
  Steadiness: string
}
