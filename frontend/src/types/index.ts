export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  avatar: string;
  created_at: string;
}

export interface Spot {
  id: number;
  name: string;
  description: string;
  location: string;
  category: string;
  image_url: string;
  rating: number;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface RouteItem {
  id: number;
  route_id: number;
  spot_id: number;
  spot: Spot;
  day_number: number;
  order_index: number;
  start_time: string;
  end_time: string;
  note: string;
}

export interface Route {
  id: number;
  title: string;
  description: string;
  user_id: number;
  status: string;
  cover_image: string;
  duration: string;
  budget: string;
  share_code: string | null;
  created_at: string;
  author: string;
  items?: RouteItem[];
}

export interface Favorite {
  id: number;
  user_id: number;
  route_id: number;
  route: Route;
  created_at: string;
}

export interface Comment {
  id: number;
  route_id: number;
  user_id: number;
  username: string;
  content: string;
  created_at: string;
}
