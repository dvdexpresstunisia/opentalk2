import type { Scenario } from '../types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'restaurant',
    title: 'Commander au restaurant',
    description: 'Interagissez avec le serveur, demandez la carte des vins et ajustez votre commande selon vos préférences alimentaires.',
    category: 'daily',
    difficulty: 'A2',
    icon: 'UtensilsCrossed',
    role: 'un serveur poli et attentif dans un bistrot traditionnel',
    userRole: 'un client venu dîner',
    prompt: 'Vous êtes un serveur chaleureux et professionnel. Accueillez le client, présentez les plats du jour, prenez sa commande et répondez avec bienveillance à ses questions ou demandes d\'adaptation.',
    initialMessage: {
      en: "Good evening! Welcome to Bistro Bellevue. Are you ready to order, or can I get you something to drink first?",
      es: "¡Buenas noches! Bienvenido a Bistro Bellevue. ¿Desea pedir una bebida para empezar o prefieren ver la carta?",
      de: "Guten Abend! Willkommen im Bistro Bellevue. Möchten Sie bereits bestellen oder möchten Sie zuerst etwas trinken?",
      it: "Buonasera! Benvenuto al Bistro Bellevue. È pronto per ordinare o desidera un aperitivo per iniziare?",
      fr: "Bonsoir ! Bienvenue au Bistro Bellevue. Êtes-vous prêt à commander ou souhaitez-vous une boisson pour commencer ?",
      pt: "Boa noite! Bem-vindo ao Bistro Bellevue. Já está pronto para fazer o pedido ou deseja tomar algo primeiro?",
      ja: "こんばんは！ビストロ・ベルビューへようこそ。ご注文はお決まりですか？まずはお飲み物からになさいますか？",
      zh: "晚上好！欢迎光临美丽景致餐馆。您准备好点餐了吗，还是先喝点什么？"
    },
    suggestedPhrases: [
      "Quels sont vos plats du jour ?",
      "Avez-vous des options végétariennes ?",
      "Puis-je avoir l'addition, s'il vous plaît ?"
    ]
  },
  {
    id: 'job-interview',
    title: "Entretien d'embauche",
    description: "Passez un entretien avec un responsable RH pour un poste stimulant. Présentez vos expériences et vos points forts.",
    category: 'work',
    difficulty: 'B2',
    icon: 'Briefcase',
    role: 'un responsable du recrutement exigeant mais bienveillant',
    userRole: 'un candidat motivé pour le poste',
    prompt: 'Vous êtes le responsable du recrutement pour une entreprise internationale. Posez des questions concrètes au candidat sur ses compétences, son parcours et sa gestion des situations difficiles.',
    initialMessage: {
      en: "Hello and welcome to our interview! Could you please introduce yourself and tell me what motivated you to apply for this position?",
      es: "¡Hola y bienvenido a la entrevista! ¿Podría presentarse y contarme qué le motivó a postular a este puesto?",
      de: "Guten Tag und willkommen zum Vorstellungsgespräch! Könnten Sie sich bitte kurz vorstellen und erklären, was Sie motiviert hat?",
      it: "Buongiorno e benvenuto al colloquio! Potrebbe presentarsi e dirmi cosa l'ha spinta a candidarsi per questa posizione?",
      fr: "Bonjour et bienvenue à cet entretien ! Pouvez-vous vous présenter et m'expliquer ce qui a motivé votre candidature ?",
      pt: "Olá e bem-vindo à nossa entrevista! Poderia apresentar-se e dizer o que o motivou a candidatar-se a esta vaga?",
      ja: "こんにちは、本日は面接にお越しいただきありがとうございます。簡単に自己紹介と、応募の動機を教えていただけますか？",
      zh: "您好，欢迎参加今天的面试！请您先作个自我介绍，并谈谈是什么吸引您应聘这个权位的？"
    },
    suggestedPhrases: [
      "Mon expérience précédente m'a permis de développer...",
      "Face à un défi complexe, je préfère...",
      "Quelles sont les perspectives d'évolution dans ce rôle ?"
    ]
  },
  {
    id: 'hotel-checkin',
    title: "À l'hôtel & Demandes particulières",
    description: "Effectuez votre enregistrement à la réception, signalez un problème de chambre ou demandez un service supplémentaire.",
    category: 'travel',
    difficulty: 'A2',
    icon: 'Hotel',
    role: 'un réceptionniste de grand hôtel très serviable',
    userRole: 'un voyageur arrivant à l\'hôtel',
    prompt: 'Vous êtes le réceptionniste à l\'accueil de l\'hôtel. Vérifiez la réservation du client, fournissez la clé de la chambre et répondez à ses besoins spécifiques.',
    initialMessage: {
      en: "Welcome to the Grand Hotel! How may I assist you with your reservation today?",
      es: "¡Bienvenido al Grand Hotel! ¿En qué puedo ayudarle con su reserva hoy?",
      de: "Willkommen im Grand Hotel! Wie kann ich Ihnen bei Ihrer Reservierung behilflich sein?",
      it: "Benvenuto al Grand Hotel! Come posso aiutarla con la sua prenotazione oggi?",
      fr: "Bienvenue au Grand Hotel ! Comment puis-je vous aider pour votre réservation aujourd'hui ?",
      pt: "Bem-vindo ao Grand Hotel! Como posso ajudá-lo com a sua reserva hoje?",
      ja: "グランドホテルへようこそ！ご予約についてお手伝いできることはございますか？",
      zh: "欢迎光临大酒店！请问今天有什么可以为您效劳的吗？"
    },
    suggestedPhrases: [
      "J'ai une réservation au nom de...",
      "Le Wi-Fi est-il inclus dans la chambre ?",
      "Puis-je avoir un départ tardif demain ?"
    ]
  },
  {
    id: 'city-directions',
    title: 'Demander son chemin en ville',
    description: 'Retrouvez votre route dans une ville inconnue en interrogeant un passant serviable.',
    category: 'travel',
    difficulty: 'A1',
    icon: 'MapPin',
    role: 'un habitant local sympathique aidant un touriste perdu',
    userRole: 'un touriste cherchant un lieu ou monument',
    prompt: 'Vous êtes un habitant local qui connaît bien la ville. Expliquez clairement le chemin au touriste qui s\'adresse à vous.',
    initialMessage: {
      en: "Excuse me, you look a bit lost! Are you looking for a specific museum or station around here?",
      es: "Disculpe, ¡parece un poco perdido! ¿Está buscando algún museo o estación cercana?",
      de: "Entschuldigung, Sie sehen etwas verloren aus! Suchen Sie ein bestimmtes Museum oder den Bahnhof?",
      it: "Scusi, sembra un po' perso! Sta cercando un museo o la stazione qui vicino?",
      fr: "Excusez-moi, vous avez l'air un peu perdu ! Cherchez-vous un musée ou la gare dans le quartier ?",
      pt: "Com licença, parece um pouco perdido! Está à procura de algum museu ou estação aqui perto?",
      ja: "すみません、道にお困りのようですね！この近くの美術館や駅をお探しですか？",
      zh: "打扰一下，您看起来好像迷路了！请问您是在找附近的博物馆或车站吗？"
    },
    suggestedPhrases: [
      "Comment puis-je me rendre à la gare centrale ?",
      "Est-ce loin d'ici à pied ?",
      "Y a-t-il une station de métro à proximité ?"
    ]
  },
  {
    id: 'business-negotiation',
    title: 'Négociation professionnelle',
    description: 'Discutez des termes d\'un contrat commercial, des délais de livraison et négociez un tarif avantageux.',
    category: 'work',
    difficulty: 'C1',
    icon: 'Handshake',
    role: 'un fournisseur de services expérimenté défendant ses prix',
    userRole: 'un acheteur ou partenaire d\'affaires',
    prompt: 'Vous négociez un contrat B2B. Soyez ouvert au compromis tout en restant ferme sur la qualité et les coûts minimums.',
    initialMessage: {
      en: "Thank you for meeting today. We reviewed your project scope, and we'd like to discuss the pricing and delivery timeline.",
      es: "Gracias por la reunión de hoy. Hemos revisado el alcance y nos gustaría discutir los precios y los plazos.",
      de: "Vielen Dank für das heutige Treffen. Wir haben das Projekt geprüft und möchten über Preise und Fristen sprechen.",
      it: "Grazie per l'incontro di oggi. Abbiamo esaminato il progetto e vorremmo discutere prezzi e tempistiche.",
      fr: "Merci pour ce rendez-vous. Nous avons étudié votre proposition et souhaitons ajuster les coûts et le calendrier.",
      pt: "Obrigado pela reunião de hoje. Analisámos a proposta e gostaríamos de discutir os preços e os prazos de entrega.",
      ja: "本日はお時間をいただきありがとうございます。提案内容を検討いたしましたが、価格と納期について調整させてください。",
      zh: "感谢您出席今天的会议。我们复核了方案，希望对价格和交付周期作进一步商榷。"
    },
    suggestedPhrases: [
      "Si nous nous engageons sur 12 mois, pouvez-vous offrir une remise ?",
      "Quel est le délai de livraison garanti ?",
      "Proposons un compromis sur les étapes de paiement."
    ]
  },
  {
    id: 'casual-chat',
    title: 'Discussion amicale autour d\'un café',
    description: 'Rencontrez un ami ou collègue et échangez sur vos loisirs, vos voyages récents et vos projets du week-end.',
    category: 'social',
    difficulty: 'A2',
    icon: 'Coffee',
    role: 'un ami proche, enthousiaste et bavard',
    userRole: 'un ami partageant ses nouvelles',
    prompt: 'Vous retrouvez votre ami dans un café. Posez des questions amicales, partagez des anecdotes simples et relancez la conversation.',
    initialMessage: {
      en: "Hey! It's so great to see you! How has your week been going so far?",
      es: "¡Hola! ¡Qué gusto verte! ¿Cómo ha ido tu semana?",
      de: "Hallo! Schön dich zu sehen! Wie war deine Woche bis jetzt?",
      it: "Ciao! Che bello vederti! Come sta andando la tua settimana?",
      fr: "Salut ! Ça fait tellement plaisir de te voir ! Comment s'est passée ta semaine ?",
      pt: "Olá! É tão bom ver-te! Como tem corrido a tua semana?",
      ja: "やあ！会えて本当に嬉しいよ！今週はどうだった？",
      zh: "嗨！见到你太高兴了！最近这一周过得怎么样？"
    },
    suggestedPhrases: [
      "J'ai découvert un nouveau passe-temps récemment.",
      "Quels sont tes projets pour ce week-end ?",
      "Tu as des recommandations de films ou séries ?"
    ]
  }
];
