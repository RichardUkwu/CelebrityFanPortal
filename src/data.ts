import { GalleryItem, NewsItem, AppNotification, SubscriptionTier } from './types';

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: 'silver_tier',
    name: 'Silver Fan Card',
    price: 2999.99,
    period: 'lifetime',
    description: 'Perfect for casual fans',
    color: 'bg-black border border-white/20 text-white rounded-none shadow-[2px_2px_0px_rgba(255,255,255,0.1)]',
    textColor: 'text-zinc-400',
    borderColor: 'border-white/20',
    btnBg: 'bg-zinc-900 border border-white/30 hover:bg-zinc-800 text-white font-mono uppercase tracking-widest rounded-none text-xs',
    benefits: [
      'Members-only newsletter',
      'Early access to announcements',
      'Exclusive digital wallpapers and photos',
      'Birthday message email from the fan club',
      'Access to private fan community',
      'Monthly behind-the-scenes content',
      'Priority access to merchandise drops'
    ]
  },
  {
    id: 'gold_tier',
    name: 'Gold Fan Card',
    price: 4999.99,
    period: 'lifetime',
    description: 'For dedicated fans',
    popular: true,
    color: 'bg-black border-2 border-amber-500/80 text-white rounded-none shadow-[4px_4px_0px_rgba(245,158,11,0.15)]',
    textColor: 'text-zinc-300',
    borderColor: 'border-amber-500/80',
    btnBg: 'bg-amber-500 hover:bg-white hover:text-black text-black font-black font-mono uppercase tracking-widest rounded-none text-xs border border-amber-500',
    benefits: [
      'Everything in Silver, plus:',
      'Priority meet-and-greet registration',
      'Exclusive video messages',
      'Quarterly virtual fan events',
      'Access to unreleased behind-the-scenes content',
      'Personalized digital autograph certificate',
      'Exclusive Gold Member badge',
      'Special giveaways and contests',
      'Priority response from fan support team'
    ]
  },
  {
    id: 'diamond_tier',
    name: 'Diamond Fan Card',
    price: 7999.99,
    period: 'lifetime',
    description: 'The ultimate Pedro Pascal fan experience',
    color: 'bg-zinc-950 border-2 border-white text-white rounded-none shadow-[4px_4px_0px_rgba(255,255,255,0.25)]',
    textColor: 'text-amber-200/90',
    borderColor: 'border-white',
    btnBg: 'bg-white hover:bg-amber-500 hover:text-black text-black font-black font-mono uppercase tracking-widest rounded-none text-xs border border-white',
    benefits: [
      'Everything in Gold, plus:',
      'VIP meet-and-greet opportunities',
      'Front-of-line access at fan events',
      'Annual private virtual Q&A session',
      'Limited-edition Diamond Member merchandise',
      'Personalized birthday video greeting opportunity',
      'Exclusive signed memorabilia raffles',
      'Access to members-only livestreams',
      'Recognition on the Diamond Members Wall',
      'First access to special appearances and events',
      'Premium welcome package'
    ]
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Gladiator II Historical Showcase',
    category: 'Tour',
    mediaUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1200',
    date: 'May 14, 2026',
    likes: 12543,
    description: 'A striking portrait from the promotion campaign. Celebrating the epic release of Gladiator II across multiple historic screening cities.',
    photographer: 'Giovanni Rossi',
    ratio: 'aspect-[16/9]',
    comments: [
      {
        id: 'c-1-1',
        author: 'Mando_Loyalist',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
        text: 'The absolute presence Pedro brings to the screen is unmatchable. He looked incredibly dapper on the red carpet!',
        timestamp: '4 hours ago',
        isVip: true
      },
      {
        id: 'c-1-2',
        author: 'Sarah_K',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
        text: 'Marcus Acacius is going to be an legendary character. Pedro belongs in historic epics!',
        timestamp: '2 days ago'
      }
    ]
  },
  {
    id: 'gal-2',
    title: 'The Last of Us Season 2 Rehearsals',
    category: 'Behind-the-scenes',
    mediaUrl: 'https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?auto=format&fit=crop&q=80&w=1200',
    date: 'April 28, 2026',
    likes: 9342,
    description: 'Candid photo of Pedro checking through scripts on the winter set of Jackson, Wyoming in Calgary.',
    photographer: 'Calgary Film Staff',
    ratio: 'aspect-[4/3]',
    comments: [
      {
        id: 'c-2-1',
        author: 'Joel_Acoustic',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=100',
        text: 'This environment perfectly captures the isolated, haunting beauty of the games. Pedro looks so focused.',
        timestamp: '1 week ago',
        isVip: true
      }
    ]
  },
  {
    id: 'gal-3',
    title: 'Fantastic Four Retro Editorial',
    category: 'Editorial',
    mediaUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=1200',
    date: 'April 10, 2026',
    likes: 15431,
    description: 'Stylized high-contrast studio editorial depicting 1960s retro-futuristic styling as Reed Richards / Mr. Fantastic.',
    photographer: 'Marta Sterling',
    ratio: 'aspect-[3/4]',
    comments: [
      {
        id: 'c-3-1',
        author: 'MCU_Updates',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=100',
        text: 'The 60s science aesthetic matches Pedro so much better than I could have imagined. Highly elegant!',
        timestamp: '3 days ago'
      }
    ]
  },
  {
    id: 'gal-4',
    title: 'Voice Recording Suite: Wild Robot',
    category: 'Studio',
    mediaUrl: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&q=80&w=1200',
    date: 'March 20, 2026',
    likes: 7210,
    description: 'Capturing dynamic vocal tracks for animation. Immersive storytelling recorded in high-end sound stages.',
    photographer: 'Lina G.',
    ratio: 'aspect-square',
    comments: [
      {
        id: 'c-4-1',
        author: 'Fink_The_Fox',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
        text: 'His performance as Fink was so heartwarming. He puts his entire soul into his voice characters.',
        timestamp: '2 weeks ago',
        isVip: true
      }
    ]
  },
  {
    id: 'gal-5',
    title: 'Bounty Hunter Helmets Cabinet',
    category: 'Behind-the-scenes',
    mediaUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1200',
    date: 'May 02, 2026',
    likes: 18456,
    description: 'Archive shot of the iconic chrome helmets on the production rack. Prepared for the cinematic screen.',
    photographer: 'Studio Tech Team',
    ratio: 'aspect-[16/9]',
    comments: []
  },
  {
    id: 'gal-6',
    title: 'Promotional Panel Smiles',
    category: 'Tour',
    mediaUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=1200',
    date: 'February 11, 2026',
    likes: 8943,
    description: 'Candid photo capturing Pedro laughing during a fan Q&A session. Classic smile, authentic warmth.',
    photographer: 'Jack Edwards',
    ratio: 'aspect-[3/4]',
    comments: []
  }
];

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Pedro Pascal Commences Filming on Marvels Fantastic Four',
    excerpt: 'The highly anticipated MCU adaptation starts production. Pedro Pascal is confirmed to lead as Reed Richards in a stylish 11960s science fiction world.',
    content: `Official production has finally commenced on Marvel Studios' highly anticipated "The Fantastic Four: First Steps." Pedro Pascal leads the legendary superhero alignment as Reed Richards, otherwise known as Mister Fantastic.

The stellar production features classic mid-century futuristic visuals, taking place in an alternate 1960s world loaded with retro-futuristic technology, vintage science labs, and stylized spacesuits. 

According to reports close to the Pinewood Studios set, Pascal has worked extensively with choreographers and SFX artists to design a uniquely physical, tactile representation of Richards' molecular stretching capabilities. 

"We want Reed to feel like a classic 60s science pioneer—inquisitive, a bit obsessive, and deeply human," shared director Matt Shakman in an official panel interface. "Pedro brings a magnificent level of emotional weight and warmth that elevates the entire narrative."

CONVENTION CORNER:
- Beskar Oath Circle members receive priority reserve seats for the Hall H panel this summer.
- VIP members can listen to an exclusive 1-minute audio log of Pedro discussing his script preparation in the audio room.
- General updates will release next month on all channels.`,
    imageUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=1200',
    date: 'June 10, 2026',
    category: 'Announcement',
    tags: ['Marvel', 'Fantastic Four', 'Reed Richards'],
    readTime: '3 min read',
    likes: 5431,
    comments: [
      {
        id: 'nc-1',
        author: 'Nerd_Vibe',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
        text: 'This is going to be the absolute highlight of Phase 6. Nobody could portray Reed better than Pedro!',
        timestamp: 'June 10, 2026',
        isVip: true
      }
    ]
  },
  {
    id: 'news-2',
    title: 'Exclusive Q&A: Joel Miller Actor Logs From Season 2 set',
    excerpt: 'Pedro Pascal talks entering Joels rugged mindset for the second season of The Last of Us, detailing the physical and emotional training required.',
    content: `We sat down exclusively with Pedro Pascal during a break on the snowy Calgary set to discuss his return as Joel Miller in HBO's "The Last of Us" Season 2. 

Following the intense, ground-breaking events of the first season, Joel's narrative shifts to Jackson—a self-sustaining community trying to survive amidst the harsh infected wilderness.

"Joel is a character carved out of intense survival and intense grief," Pedro shared. "In Season 2, we explore the domestic side of that defense mechanism. The connection with Ellie is strained, yet holds a massive, unexpressed gravity."

To thank his loyal fans on this portal, Pedro has recorded an exclusive voice message detailing behind-the-scenes moments on set—active VIP and Beskar Oath member accounts can stream this voice diary right now in the audio console!`,
    imageUrl: 'https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?auto=format&fit=crop&q=80&w=1200',
    date: 'June 01, 2026',
    category: 'Behind-the-scenes',
    tags: ['The Last of Us', 'HBO', 'Behind the Scenes'],
    readTime: '2 min read',
    likes: 6512,
    comments: []
  },
  {
    id: 'news-3',
    title: 'Marcus Acacius: Dissecting the Glory of Gladiator II',
    excerpt: 'A technical overview of Pedro Pascals physical combat training and majestic costume designs for Ridley Scotts Roman arena return.',
    content: `For historical movie enthusiasts and action scholars, we got an inside look at the tactical sword-play and Roman armor preparations Pedro Pascal undertook to play General Marcus Acacius in Gladiator II.

Unlike traditional greenscreen superhero productions, Ridley Scott built massive actual physical Roman coliseums, arches, and streets in Malta, providing an incredibly visceral arena for the actors.

"Acacius represents a weary yet incredibly fierce Roman general who served under Maximus," explains armor designer Charles Sterling. "We crafted his silver-lined breastplate with custom engravings mapping his conquests across Africa, giving the character a grand, battle-tested visual weight."

Key Battle Stats:
1. Combat Training: 3 months of heavy gladiatorial shield-and-gladius sparring.
2. Costume Weight: Over 22 pounds of cast metal armor plate and wool lining.
3. Roman stunts: Over 85% of chariot driving and arena sword sequences handled directly by Pascal.

High-definition visual logs of the premier are uploaded in the Gallery viewport! Explore the epic Roman scale now.`,
    imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1200',
    date: 'May 20, 2026',
    category: 'Interview',
    tags: ['Gladiator II', 'Ridley Scott', 'Interview'],
    readTime: '5 min read',
    likes: 3845,
    comments: []
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Gladiator II Red Carpet Added!',
    message: 'HD photo archive from the historic Roman premiere has been uploaded. Explore Pedro\'s regal suit.',
    timestamp: 'Just now',
    read: false,
    category: 'gallery'
  },
  {
    id: 'notif-2',
    title: 'VIP Exclusive: Joel Miller Voice Logs',
    message: 'An exclusive raw rehearsal voice commentary by Pedro Pascal has been unlocked for VIP accounts.',
    timestamp: '2 hours ago',
    read: false,
    category: 'release'
  },
  {
    id: 'notif-3',
    title: 'Fantastic Four Filming Commenced',
    message: 'Pinewood studio officially begins superhero tracking. VIP members secure Hall H Q&A reservations.',
    timestamp: '3 days ago',
    read: true,
    category: 'alert'
  }
];
