export interface LiveKitAccessTokenRequest {
  RoomName: string;
  ParticipantIdentity: string;
  CanPublish: boolean;
  CanSubscribe: boolean;
  AudioOnly: boolean;
}
