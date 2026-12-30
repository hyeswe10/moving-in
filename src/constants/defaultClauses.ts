/**
 * 처음 채워 둘 특약 문구. key는 '처음 문구로'를 눌렀을 때 원래 문구를 찾는 값이라 바꾸지 않는다.
 * 법무부 주택임대차표준계약서의 특약과 임대차 특약 작성 안내를 참고해 새로 쓴 예시다.
 */
export const defaultClauses = [
  {
    key: 'no_new_mortgage',
    required: true,
    title: '근저당 금지',
    body: '임대인은 계약일부터 임차인의 전입신고일 다음 날까지 이 주택에 근저당권 등 새로운 권리를 설정하지 않는다. 이를 어기면 임차인은 계약을 해제할 수 있고, 임대인은 받은 돈 전액을 즉시 반환하고 손해를 배상한다.',
  },
  {
    key: 'loan_denied',
    required: true,
    title: '대출이 안 될 때',
    body: '임차인의 전세자금대출이 승인되지 않으면 이 계약은 해제되며, 임대인은 계약금 전액을 O일 안에 반환한다.',
  },
  {
    key: 'guarantee_denied',
    required: true,
    title: '보증보험이 안 될 때',
    body: '임대인은 전세보증금 반환보증 가입에 협조한다. 임대인 또는 주택의 사유로 가입이 거절되면 임차인은 계약을 해제할 수 있고, 임대인은 받은 돈 전액을 즉시 반환한다.',
  },
  {
    key: 'hidden_debt',
    required: true,
    title: '세금 체납·숨은 보증금',
    body: '임대인이 알리지 않은 세금 체납이나 선순위 보증금이 확인되면, 임차인은 위약금 없이 계약을 해제할 수 있다.',
  },
  {
    key: 'clear_mortgage',
    required: false,
    title: '기존 근저당 말소',
    body: '임대인은 잔금을 받는 즉시 기존 근저당권(채권최고액 O원)을 전액 상환하고 말소를 신청하며, 접수증을 당일 임차인에게 준다.',
  },
  {
    key: 'repair_before',
    required: false,
    title: '입주 전 수리',
    body: '임대인은 입주 전까지 OO을 임대인 비용으로 수리한다.',
  },
  {
    key: 'repair_after',
    required: false,
    title: '입주 후 고장',
    body: '보일러, 누수, 배관 등 주요 설비의 고장은 임차인의 잘못이 아니면 임대인이 수리한다.',
  },
  {
    key: 'return_deposit',
    required: false,
    title: '나갈 때 보증금',
    body: '임대인은 계약이 끝나면 새 임차인을 구했는지와 관계없이 보증금을 반환한다.',
  },
]

/** DB에 넣는 모양 */
export const defaultClauseRows = defaultClauses.map((c, i) => ({
  default_key: c.key,
  is_required: c.required,
  title: c.title,
  body: c.body,
  sort_order: i + 1,
}))
