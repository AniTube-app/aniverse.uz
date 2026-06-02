/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Episode {
  id: string;
  title: string;
  videoUrl: string;
  duration?: string;
}

export interface Anime {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  category: string;
  rating: number;
  episodes: Episode[];
  neonColor?: string;
  status?: 'Ongoing' | 'Tugallangan';
  studio?: string;
  year?: string;
  country?: string;
  dubStudio?: string;
  season?: string;
}
