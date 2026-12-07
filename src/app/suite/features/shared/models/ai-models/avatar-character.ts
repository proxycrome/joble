
export interface AvatarCharacterModel {
  background_color?: any
  eye_color?: any
  facial_hair?: any
  glass?: any
  hair?: any
  id?: any
  image_url?: string
  name?: string
  skin_color?: any
  voice?: string
}


export interface Glass {
id: number
name: string
object_file: string
}

export interface Hair {
id: number
name: string
object_file: string
}

export interface FacialHair {
id: number
name: string
object_file: string
}

export interface UpdateAvatarCharacterModel {
    name: string,
    eye_color?: string,
    skin_color?: string,
    background_color?: string,
    voice?: string,
    glass_id?: any,
    hair_id?: any,
    facial_hair_id?: any,
}
