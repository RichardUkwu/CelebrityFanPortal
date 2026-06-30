export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
  isVip?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Concert' | 'Studio' | 'Behind-the-scenes' | 'Editorial' | 'Tour';
  mediaUrl: string;
  date: string;
  likes: number;
  hasLiked?: boolean;
  description: string;
  photographer: string;
  ratio: 'aspect-square' | 'aspect-[4/3]' | 'aspect-[16/9]' | 'aspect-[3/4]';
  comments: Comment[];
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  date: string;
  category: 'Announcement' | 'Music Release' | 'Tour' | 'Interview' | 'Behind-the-scenes';
  tags: string[];
  readTime: string;
  likes: number;
  hasLiked?: boolean;
  comments: Comment[];
}

export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  popular?: boolean;
  color: string;
  textColor: string;
  borderColor: string;
  btnBg: string;
  benefits: string[];
}

export interface SubscriptionStatus {
  tierId: string;
  price: number;
  subscribedAt: string;
  invoiceNumber: string;
  active: boolean;
  cardLast4: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'alert' | 'release' | 'gallery' | 'chat';
  link?: string;
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  alias: string;
  membership?: SubscriptionStatus | null;
}

