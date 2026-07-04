const skill = (id, categoryId, name, description, order) => ({
  id,
  categoryId,
  name,
  description,
  totalXp: 0,
  order,
});

export const seedCategories = [
  { id: "cat-int", name: "지적 능력", emoji: "📚", color: "#4fa9f5", sortOrder: 1 },
  { id: "cat-body", name: "신체적 능력", emoji: "💪", color: "#6cc24a", sortOrder: 2 },
  { id: "cat-social", name: "사회적 능력", emoji: "🌸", color: "#f57fa8", sortOrder: 3 },
];

export const seedSkills = [
  skill("int-korean", "cat-int", "국어", "독서, 글쓰기, 어휘력", 0),
  skill("int-foreign", "cat-int", "외국어", "영어 등 외국어 공부", 1),
  skill("int-math", "cat-int", "수학", "수학 공부, 논리적 사고", 2),
  skill("int-finance", "cat-int", "금융", "경제, 투자, 재테크", 3),
  skill("int-society", "cat-int", "사회", "사회, 시사, 정치 지식", 4),
  skill("int-science", "cat-int", "과학", "과학 지식과 탐구", 5),
  skill("int-history", "cat-int", "역사", "역사 지식", 6),
  skill("int-music", "cat-int", "음악", "악기, 음악 이론, 감상", 7),
  skill("int-culture", "cat-int", "문화상식", "예술, 문화 전반의 교양", 8),
  skill("int-common", "cat-int", "기초상식", "일반 상식", 9),
  skill("int-major", "cat-int", "전공", "전공 분야 공부", 10),
  skill("body-stamina", "cat-body", "기초체력", "규칙적 생활, 기본 체력", 11),
  skill("body-endurance", "cat-body", "지구력", "유산소, 오래 버티는 힘", 12),
  skill("body-athletic", "cat-body", "운동능력", "근력, 순발력, 스포츠", 13),
  skill("body-looks", "cat-body", "외모", "피부, 헤어, 자기관리", 14),
  skill("body-immunity", "cat-body", "면역력", "수면, 영양, 건강 습관", 15),
  skill("social-relation", "cat-social", "인간관계", "친구, 가족, 사람들과의 관계", 16),
  skill("social-speech", "cat-social", "언어능력", "대화, 화술, 발표", 17),
  skill("social-fashion", "cat-social", "패션감각", "옷 입기, 스타일링", 18),
  skill("social-makeup", "cat-social", "화장기술", "메이크업, 그루밍", 19),
];
