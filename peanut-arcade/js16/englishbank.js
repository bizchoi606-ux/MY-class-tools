"use strict";
/* ───── 영어 자료 ───── EW 낱말: 단계마다 "word 뜻"을 쉼표로 잇는다. ES 문장: 영어|우리말.
   3~6학년 단계는 교과서가 아니라 어려운 정도로 나눈 것이다. 문장은 모두 새로 지었다 */
const EGRADE = ["3학년", "4학년", "5학년", "6학년"];
const EW = [
"apple 사과,banana 바나나,milk 우유,water 물,bread 빵,egg 달걀,cat 고양이,dog 개,bird 새,fish 물고기,lion 사자,tiger 호랑이,bear 곰,pig 돼지,cow 소,duck 오리,ball 공,book 책,bag 가방,pencil 연필,ruler 자,eraser 지우개,desk 책상,chair 의자,door 문,window 창문,red 빨간색,blue 파란색,green 초록색,yellow 노란색,black 검은색,white 하얀색,one 하나,two 둘,three 셋,five 다섯,seven 일곱,ten 열,mom 엄마,dad 아빠,sister 여자 형제,brother 남자 형제,baby 아기,eye 눈,nose 코,mouth 입,ear 귀,hand 손,foot 발,sun 해,star 별,tree 나무,flower 꽃,big 큰,small 작은,happy 행복한,sad 슬픈,run 달리다,jump 뛰어오르다,sing 노래하다,swim 수영하다,car 자동차",
"morning 아침,lunch 점심밥,dinner 저녁밥,breakfast 아침밥,school 학교,teacher 선생님,student 학생,friend 친구,family 가족,grandmother 할머니,grandfather 할아버지,uncle 삼촌,sunny 화창한,rainy 비 오는,snowy 눈 오는,windy 바람 부는,cloudy 흐린,hot 더운,cold 추운,Monday 월요일,Tuesday 화요일,Wednesday 수요일,Thursday 목요일,Friday 금요일,Saturday 토요일,Sunday 일요일,watch 손목시계,umbrella 우산,glove 장갑,shoes 신발,hat 모자,shirt 셔츠,pants 바지,socks 양말,jacket 재킷,soccer 축구,baseball 야구,basketball 농구,music 음악,math 수학,science 과학,art 미술,cook 요리사,doctor 의사,singer 가수,eat 먹다,drink 마시다,sleep 자다,dance 춤추다,read 읽다,write 쓰다,draw 그리다,open 열다,close 닫다,tall 키가 큰,short 짧은,long 긴,new 새로운,old 오래된,hungry 배고픈,tired 피곤한,angry 화난",
"January 1월,February 2월,March 3월,April 4월,May 5월,June 6월,July 7월,August 8월,September 9월,October 10월,November 11월,December 12월,spring 봄,summer 여름,autumn 가을,winter 겨울,library 도서관,hospital 병원,bank 은행,museum 박물관,bakery 빵집,park 공원,station 역,restaurant 식당,market 시장,left 왼쪽,right 오른쪽,straight 똑바로,behind 뒤에,between 사이에,under 아래에,beautiful 아름다운,strong 힘센,kind 친절한,funny 웃기는,brave 용감한,smart 똑똑한,delicious 맛있는,sweet 달콤한,salty 짠,sour 신,spicy 매운,buy 사다,sell 팔다,visit 방문하다,travel 여행하다,clean 청소하다,wash 씻다,study 공부하다,learn 배우다,teach 가르치다,help 돕다,birthday 생일,present 선물,party 잔치,weekend 주말,vacation 방학,weather 날씨,season 계절,country 나라,picture 그림,hobby 취미,often 자주,always 항상",
"address 주소,subject 과목,history 역사,language 언어,culture 문화,festival 축제,tradition 전통,environment 환경,energy 에너지,earth 지구,forest 숲,ocean 바다,island 섬,mountain 산,river 강,desert 사막,plastic 플라스틱,recycle 재활용하다,save 아끼다,protect 보호하다,health 건강,exercise 운동,medicine 약,headache 두통,fever 열,stomachache 배탈,vegetable 채소,healthy 건강한,scientist 과학자,engineer 기술자,artist 예술가,writer 작가,pilot 조종사,nurse 간호사,police officer 경찰관,firefighter 소방관,reporter 기자,dream 꿈,future 미래,plan 계획,important 중요한,difficult 어려운,easy 쉬운,different 다른,expensive 비싼,cheap 값싼,faster 더 빠른,stronger 더 힘센,taller 키가 더 큰,because 왜냐하면,before 전에,after 후에,believe 믿다,remember 기억하다,forget 잊다,invite 초대하다,borrow 빌리다,agree 동의하다,choose 고르다,finish 끝내다,question 질문,answer 대답,information 정보,neighbor 이웃"
].map(s => s.split(",").map(t => { const i = t.search(/ (?=[^A-Za-z ])/); return [t.slice(0, i), t.slice(i + 1)]; })); // 우리말이 시작되는 곳에서 나눈다
const ES = [`I like apples.|나는 사과를 좋아해.
This is my mom.|이분은 우리 엄마야.
I have a red ball.|나는 빨간 공이 있어.
It is a big dog.|그것은 큰 개야.
Do you like milk?|너는 우유를 좋아하니?
I can swim well.|나는 수영을 잘할 수 있어.
Is it a pencil?|그것은 연필이니?
How many cows are there?|소가 몇 마리 있니?
Open the door, please.|문을 열어 주세요.
I am ten years old.|나는 열 살이야.
What color is it?|그것은 무슨 색이니?
She is my sister.|그 애는 내 여동생이야.
I don't have a ruler.|나는 자가 없어.
Can you jump high?|너는 높이 뛸 수 있니?
Look at the stars.|저 별들을 봐.
The cat is very small.|그 고양이는 아주 작아.
Let's sing together.|함께 노래하자.
My bag is blue.|내 가방은 파란색이야.
Don't run here.|여기에서 뛰지 마.
I see three birds.|새 세 마리가 보여.`,
`What day is it today?|오늘은 무슨 요일이니?
It is sunny and hot.|화창하고 더워.
Let's play soccer after school.|학교 끝나고 축구하자.
What time is it now?|지금 몇 시니?
It is time for lunch.|점심 먹을 시간이야.
Whose umbrella is this?|이것은 누구의 우산이니?
My uncle is a doctor.|우리 삼촌은 의사야.
I am drawing a picture.|나는 그림을 그리고 있어.
What are you doing?|너는 무엇을 하고 있니?
He is reading a book.|그는 책을 읽고 있어.
Put on your jacket.|재킷을 입어.
How much is this hat?|이 모자는 얼마예요?
Where is my watch?|내 손목시계는 어디 있니?
It is on the desk.|그것은 책상 위에 있어.
I want some water.|나는 물을 좀 원해.
She is tall and strong.|그녀는 키가 크고 힘이 세.
Are you tired today?|너 오늘 피곤하니?
We have math on Monday.|우리는 월요일에 수학이 있어.
My grandmother cooks very well.|우리 할머니는 요리를 아주 잘하셔.
You can use my eraser.|내 지우개를 써도 돼.`,
`When is your birthday?|네 생일은 언제니?
My birthday is in October.|내 생일은 10월이야.
Where is the library?|도서관은 어디에 있나요?
Go straight and turn left.|똑바로 가서 왼쪽으로 도세요.
What did you do yesterday?|너는 어제 무엇을 했니?
I visited my uncle last weekend.|나는 지난 주말에 삼촌 댁에 갔어.
The soup is too salty.|그 수프는 너무 짜.
I will clean my room.|나는 내 방을 청소할 거야.
How was your vacation?|네 방학은 어땠니?
It was a lot of fun.|아주 재미있었어.
What season do you like?|너는 어떤 계절을 좋아하니?
I like winter because of snow.|나는 눈 때문에 겨울이 좋아.
The bank is next to the park.|은행은 공원 옆에 있어.
Would you like some bread?|빵 좀 드시겠어요?
My hobby is taking pictures.|내 취미는 사진 찍기야.
She bought a present for me.|그녀는 나에게 줄 선물을 샀어.
I learn English every day.|나는 날마다 영어를 배워.
He always helps his friends.|그는 항상 친구들을 도와.
What do you do on weekends?|너는 주말마다 무엇을 하니?
There are many flowers in spring.|봄에는 꽃이 많아.`,
`What do you want to be?|너는 무엇이 되고 싶니?
I want to be a scientist.|나는 과학자가 되고 싶어.
You should drink more water.|너는 물을 더 마셔야 해.
I have a headache and a fever.|나는 머리가 아프고 열이 나.
She is taller than her brother.|그녀는 남동생보다 키가 커.
What are you going to do tomorrow?|너는 내일 무엇을 할 거니?
We are going to visit an island.|우리는 섬에 갈 거야.
How often do you exercise?|너는 얼마나 자주 운동하니?
I exercise three times a week.|나는 일주일에 세 번 운동해.
We should save energy for the earth.|우리는 지구를 위해 에너지를 아껴야 해.
Which subject is the most difficult?|어떤 과목이 가장 어렵니?
I think history is important.|나는 역사가 중요하다고 생각해.
Do you know about this festival?|너 이 축제에 대해 아니?
Can I borrow your pencil, please?|연필 좀 빌려도 될까?
Don't forget to bring your umbrella.|우산 가져오는 것을 잊지 마.
I was happy because we won.|우리가 이겨서 나는 기뻤어.
How can I get to the museum?|박물관에 어떻게 가나요?
Thank you for inviting me.|초대해 줘서 고마워.
This car is faster than that one.|이 차는 저 차보다 빨라.
Let's protect the forest together.|함께 숲을 지키자.`].map(s => s.split("\n").map(r => r.split("|")));
