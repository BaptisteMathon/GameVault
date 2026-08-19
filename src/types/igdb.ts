export interface IGDBGame {
    id: number;
    name: string;
    cover?: {
      id: number;
      url: string;
    };
    first_release_date?: number;
    platforms?: {
      id: number;
      name: string;
    }[];
    genres?: {
      id: number;
      name: string;
    }[];
    rating?: number;
    summary?: string;
    involved_companies?: {
      id: number;
      developer: boolean;
      publisher: boolean;
      company: {
        id: number;
        name: string;
      };
    }[];
  }