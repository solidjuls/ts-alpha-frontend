import { createAuthenticatedAxios } from '../utils/api';

export interface HomepageTournament {
  id: number;
  name: string;
  statusId: number;
  registrations: number;
}

export interface TopVideo {
  usaPlayerId: string;
  ussrPlayerId: string;
  usaPlayer: string;
  ussrPlayer: string;
  usaCountryCode: string;
  ussrCountryCode: string;
  tournamentName: string;
  gameDate: string;
  videoURL: string;
}

export interface HomepageResponse {
  tournaments: HomepageTournament[];
  totalPlayers: number;
  distinctCountries: number;
  totalGames: number;
  topVideos: TopVideo[];
}

class HomepageService {
  private axiosInstance;

  constructor() {
    this.axiosInstance = createAuthenticatedAxios();
  }

  async getHomepageData(): Promise<HomepageResponse> {
    const response = await this.axiosInstance.get('/homepage');
    return response.data;
  }
}

export const homepageService = new HomepageService();
export default homepageService;
