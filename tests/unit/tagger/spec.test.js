// lines that have been fixed, moved here from tests/_hmm/tagger.hmm.js by `pnpm spec:promote`
import test from 'tape'
import nlp from '../../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[tagger/spec] '

// one sentence per line, with one base tag for each term
// - a pronoun is a Noun (я, это, кто-то), and every verb form is Vb (infinitive, past, буду, imperative)
// - possessives are Poss (мой, наш, его, свой), and этот/эта/каждый/весь before a noun are Det
// - не and нет are Negative, никогда is Adv, никто/ничего are Noun
// - short adjectives are Adj (рад, готов, открыта), and нужно/можно are Vb
// - сегодня/завтра/вчера, weekdays and months are Date - утром, вечером, летом are Adv
// - холодно/тепло/жарко are Adv
// - hyphenated words are one term (по-русски), and a dash is punctuation
const spec = `
# at home
Я встаю в семь часов. {Noun,Vb,Prep,Val,Noun} # I get up at seven o'clock.
Она принимает горячий душ. {Noun,Vb,Adj,Noun} # She takes a hot shower.
Мы завтракаем на кухне. {Noun,Vb,Prep,Noun} # We have breakfast in the kitchen.
Он убирает свою комнату. {Noun,Vb,Poss,Noun} # He tidies his room.
Кухня очень чистая. {Noun,Adv,Adj} # The kitchen is very clean.
Наша гостиная большая и светлая. {Poss,Noun,Adj,Conj,Adj} # Our living room is big and bright.
Ты закрываешь окно. {Noun,Vb,Noun} # You close the window.
Моя кровать удобная. {Poss,Noun,Adj} # My bed is comfortable.
Бабушка моет посуду. {Noun,Vb,Noun} # Grandma washes the dishes.
Вечером мы смотрим телевизор. {Adv,Noun,Vb,Noun} # In the evening we watch television.
Кошка спит под столом. {Noun,Vb,Prep,Noun} # The cat sleeps under the table.
Папа включает лампу. {Noun,Vb,Noun} # Dad turns on the lamp.
Ключи лежат на столе. {Noun,Vb,Prep,Noun} # The keys are on the table.
Мама поливает цветы. {Noun,Vb,Noun} # Mom waters the flowers.
Будильник звонит слишком рано. {Noun,Vb,Adv,Adv} # The alarm clock rings too early.
Мы хорошо спим здесь. {Noun,Adv,Vb,Adv} # We sleep well here.
Ты вешаешь одежду в шкаф. {Noun,Vb,Noun,Prep,Noun} # You hang the clothes in the wardrobe.
Дверь открыта. {Noun,Adj} # The door is open.
Сад маленький, но красивый. {Noun,Adj,Conj,Adj} # The garden is small but beautiful.
Я чищу зубы. {Noun,Vb,Noun} # I brush my teeth.
Он быстро одевается. {Noun,Adv,Vb} # He gets dressed quickly.
Мы ужинаем в гостиной. {Noun,Vb,Prep,Noun} # We have dinner in the living room.
Холодильник пустой. {Noun,Adj} # The fridge is empty.
Стены белые. {Noun,Adj} # The walls are white.
Они красят потолок. {Noun,Vb,Noun} # They are painting the ceiling.
Диван новый. {Noun,Adj} # The sofa is new.
Я пылесошу ковёр. {Noun,Vb,Noun} # I vacuum the carpet.
Она заправляет постель каждое утро. {Noun,Vb,Noun,Det,Noun} # She makes the bed every morning.
Отопление работает хорошо. {Noun,Vb,Adv} # The heating works well.
Ты выключаешь свет. {Noun,Vb,Noun} # You turn off the light.
Мы снимаем квартиру. {Noun,Vb,Noun} # We rent an apartment.
Лестница узкая. {Noun,Adj} # The staircase is narrow.
Сосед стучит в дверь. {Noun,Vb,Prep,Noun} # The neighbour knocks on the door.
Он чинит кран. {Noun,Vb,Noun} # He fixes the tap.
Я ложусь спать поздно. {Noun,Vb,Vb,Adv} # I go to bed late.

# food and cooking
Я режу лук. {Noun,Vb,Noun} # I chop the onion.
Она варит суп. {Noun,Vb,Noun} # She cooks soup.
Хлеб свежий. {Noun,Adj} # The bread is fresh.
Мы пьём апельсиновый сок. {Noun,Vb,Adj,Noun} # We drink orange juice.
Он добавляет соль. {Noun,Vb,Noun} # He adds salt.
Суп слишком горячий. {Noun,Adv,Adj} # The soup is too hot.
Ты любишь шоколад. {Noun,Vb,Noun} # You like chocolate.
Помидоры спелые. {Noun,Adj} # The tomatoes are ripe.
Она ест зелёный салат. {Noun,Vb,Adj,Noun} # She eats a green salad.
Этот сыр очень вкусный. {Det,Noun,Adv,Adj} # This cheese is very tasty.
Мы заказываем пиццу. {Noun,Vb,Noun} # We order a pizza.
Официант приносит меню. {Noun,Vb,Noun} # The waiter brings the menu.
Я смешиваю муку и сахар. {Noun,Vb,Noun,Conj,Noun} # I mix the flour and sugar.
Духовка горячая. {Noun,Adj} # The oven is hot.
Они пробуют красное вино. {Noun,Vb,Adj,Noun} # They taste the red wine.
Мясо готовится медленно. {Noun,Vb,Adv} # The meat cooks slowly.
Ты пьёшь кофе без сахара. {Noun,Vb,Noun,Prep,Noun} # You drink coffee without sugar.
Она покупает фрукты на рынке. {Noun,Vb,Noun,Prep,Noun} # She buys fruit at the market.
Обед был вкусный. {Noun,Vb,Adj} # The lunch was tasty.
Он чистит картошку. {Noun,Vb,Noun} # He peels the potatoes.
Масло тает на сковороде. {Noun,Vb,Prep,Noun} # The butter melts in the pan.
Я предпочитаю рыбу. {Noun,Vb,Noun} # I prefer fish.
Пекарь продаёт булочки. {Noun,Vb,Noun} # The baker sells buns.
Дети обожают мороженое. {Noun,Vb,Noun} # The children love ice cream.
Она наливает молоко в чашку. {Noun,Vb,Noun,Prep,Noun} # She pours milk into a cup.
Рис готов. {Noun,Adj} # The rice is ready.
Мы ужинаем в восемь часов. {Noun,Vb,Prep,Val,Noun} # We have dinner at eight o'clock.
Ты накрываешь на стол. {Noun,Vb,Prep,Noun} # You set the table.
Повар достаёт пирог. {Noun,Vb,Noun} # The cook takes out the pie.
Он ест слишком быстро. {Noun,Vb,Adv,Adv} # He eats too fast.
Я пью стакан молока. {Noun,Vb,Noun,Noun} # I drink a glass of milk.
Ресторан полный. {Noun,Adj} # The restaurant is full.
Мы делим десерт. {Noun,Vb,Noun} # We share a dessert.
Чай ещё горячий. {Noun,Adv,Adj} # The tea is still hot.
Соус слишком солёный. {Noun,Adv,Adj} # The sauce is too salty.

# work
Я работаю в офисе. {Noun,Vb,Prep,Noun} # I work in an office.
Она отправляет письмо. {Noun,Vb,Noun} # She sends a letter.
Директор подписывает договор. {Noun,Vb,Noun} # The director signs the contract.
У нас важная встреча. {Prep,Noun,Adj,Noun} # We have an important meeting.
Секретарь печатает документ. {Noun,Vb,Noun} # The secretary prints the document.
Ты пишешь отчёт. {Noun,Vb,Noun} # You write a report.
Сотрудники приходят рано. {Noun,Vb,Adv} # The employees arrive early.
Мой коллега болен. {Poss,Noun,Adj} # My colleague is sick.
Она ищет новую работу. {Noun,Vb,Adj,Noun} # She is looking for a new job.
Компания нанимает десять человек. {Noun,Vb,Val,Noun} # The company is hiring ten people.
Я заканчиваю этот проект завтра. {Noun,Vb,Det,Noun,Date} # I finish this project tomorrow.
Клиент ждёт ответ. {Noun,Vb,Noun} # The customer is waiting for an answer.
Мы подписываем бумаги. {Noun,Vb,Noun} # We sign the papers.
Он получает хорошую зарплату. {Noun,Vb,Adj,Noun} # He earns a good salary.
Она руководит маленькой командой. {Noun,Vb,Adj,Noun} # She leads a small team.
Ты делаешь перерыв. {Noun,Vb,Noun} # You take a break.
Начальник говорит с рабочими. {Noun,Vb,Prep,Noun} # The boss talks with the workers.
Завод выпускает машины. {Noun,Vb,Noun} # The factory makes cars.
У неё собеседование в понедельник. {Prep,Noun,Noun,Prep,Date} # She has an interview on Monday.
Мы много работаем на этой неделе. {Noun,Adv,Vb,Prep,Det,Noun} # We are working a lot this week.
Почтальон разносит почту. {Noun,Vb,Noun} # The mail carrier delivers the mail.
Медсестра ухаживает за больными. {Noun,Vb,Prep,Noun} # The nurse cares for the sick.
Пекарь встаёт очень рано. {Noun,Vb,Adv,Adv} # The baker gets up very early.
Они строят высокий дом. {Noun,Vb,Adj,Noun} # They are building a tall house.
Журналист задаёт вопрос. {Noun,Vb,Noun} # The journalist asks a question.
Механик чинит мотор. {Noun,Vb,Noun} # The mechanic fixes the engine.
Я делю кабинет с Юлей. {Noun,Vb,Noun,Prep,Noun} # I share an office with Yulia.
Адвокат защищает клиента. {Noun,Vb,Noun} # The lawyer defends the client.
Пожарный тушит огонь. {Noun,Vb,Noun} # The firefighter puts out the fire.
Инженер проверяет чертёж. {Noun,Vb,Noun} # The engineer checks the drawing.

# school
Ученик открывает тетрадь. {Noun,Vb,Noun} # The pupil opens the notebook.
Учительница пишет на доске. {Noun,Vb,Prep,Noun} # The teacher writes on the board.
Мы учим песню. {Noun,Vb,Noun} # We are learning a song.
Ты делаешь домашнее задание. {Noun,Vb,Adj,Noun} # You do your homework.
Урок скоро начинается. {Noun,Adv,Vb} # The lesson starts soon.
Ученики поднимают руки. {Noun,Vb,Noun} # The pupils raise their hands.
Она изучает медицину. {Noun,Vb,Noun} # She studies medicine.
Я читаю одну главу каждый вечер. {Noun,Vb,Val,Noun,Det,Noun} # I read one chapter every evening.
Экзамен лёгкий. {Noun,Adj} # The exam is easy.
Он всегда забывает ручку. {Noun,Adv,Vb,Noun} # He always forgets his pen.
Библиотека тихая. {Noun,Adj} # The library is quiet.
Мы повторяем уроки. {Noun,Vb,Noun} # We review the lessons.
Учитель проверяет тетради. {Noun,Vb,Noun} # The teacher checks the notebooks.
Ты понимаешь правило. {Noun,Vb,Noun} # You understand the rule.
Дети рисуют дерево. {Noun,Vb,Noun} # The children draw a tree.
Она читает стихотворение. {Noun,Vb,Noun} # She reads a poem.
Мой сын учится читать. {Poss,Noun,Vb,Vb} # My son is learning to read.
Звонок звенит в полдень. {Noun,Vb,Prep,Noun} # The bell rings at noon.
Они играют во дворе. {Noun,Vb,Prep,Noun} # They play in the yard.
Я ищу слово в словаре. {Noun,Vb,Noun,Prep,Noun} # I look up a word in the dictionary.
Школа закрыта в августе. {Noun,Adj,Prep,Date} # The school is closed in August.
Моя дочь любит математику. {Poss,Noun,Vb,Noun} # My daughter likes mathematics.
Директор встречает родителей. {Noun,Vb,Noun} # The principal meets the parents.
Мы слушаем сказку. {Noun,Vb,Noun} # We listen to a fairy tale.
Ты задаёшь хороший вопрос. {Noun,Vb,Adj,Noun} # You ask a good question.
Студентка делает записи. {Noun,Vb,Noun} # The student takes notes.
Он сдаёт экзамен. {Noun,Vb,Noun} # He takes the exam.
Урок длинный и трудный. {Noun,Adj,Conj,Adj} # The lesson is long and difficult.
Карандаши лежат в пенале. {Noun,Vb,Prep,Noun} # The pencils are in the pencil case.
Она говорит на трёх языках. {Noun,Vb,Prep,Val,Noun} # She speaks three languages.

# travel and transport
Мы едем на поезде в Казань. {Noun,Vb,Prep,Noun,Prep,Noun} # We are going by train to Kazan.
Самолёт взлетает в полдень. {Noun,Vb,Prep,Noun} # The plane takes off at noon.
Она покупает билет. {Noun,Vb,Noun} # She buys a ticket.
Автобус опаздывает. {Noun,Vb} # The bus is late.
Я бронирую номер. {Noun,Vb,Noun} # I book a room.
Он водит старую машину. {Noun,Vb,Adj,Noun} # He drives an old car.
Туристы посещают собор. {Noun,Vb,Noun} # The tourists visit the cathedral.
Ты несёшь тяжёлый чемодан. {Noun,Vb,Adj,Noun} # You carry a heavy suitcase.
Корабль покидает порт. {Noun,Vb,Noun} # The ship leaves the port.
Мы пересекаем границу. {Noun,Vb,Noun} # We cross the border.
Дорога длинная. {Noun,Adj} # The road is long.
Они берут велосипеды напрокат. {Noun,Vb,Noun,Adv} # They rent bikes.
Я ищу вокзал. {Noun,Vb,Noun} # I am looking for the train station.
Гостиница находится около пляжа. {Noun,Vb,Prep,Noun} # The hotel is near the beach.
Водитель ждёт у двери. {Noun,Vb,Prep,Noun} # The driver waits by the door.
Мы идём к деревне. {Noun,Vb,Prep,Noun} # We walk toward the village.
Ты показываешь паспорт. {Noun,Vb,Noun} # You show your passport.
Полёт длится два часа. {Noun,Vb,Val,Noun} # The flight lasts two hours.
Она берёт такси. {Noun,Vb,Noun} # She takes a taxi.
Пассажиры ждут на платформе. {Noun,Vb,Prep,Noun} # The passengers wait on the platform.
Он паркует машину. {Noun,Vb,Noun} # He parks the car.
Карта лежит в моей сумке. {Noun,Vb,Prep,Poss,Noun} # The map is in my bag.
Гид говорит по-английски. {Noun,Vb,Adv} # The guide speaks English.
Я еду в Москву в июне. {Noun,Vb,Prep,Noun,Prep,Date} # I am going to Moscow in June.
Грузовик перекрывает улицу. {Noun,Vb,Noun} # The truck is blocking the street.
Они приезжают в Сочи вечером. {Noun,Vb,Prep,Noun,Adv} # They arrive in Sochi in the evening.
Она выходит на следующей остановке. {Noun,Vb,Prep,Adj,Noun} # She gets off at the next stop.
Пилот приветствует пассажиров. {Noun,Vb,Noun} # The pilot greets the passengers.
Поездка утомительная. {Noun,Adj} # The trip is tiring.
Мы спим в палатке. {Noun,Vb,Prep,Noun} # We sleep in a tent.

# weather and nature
Снег идёт с утра. {Noun,Vb,Prep,Noun} # It has been snowing since morning.
Небо голубое. {Noun,Adj} # The sky is blue.
Облака серые. {Noun,Adj} # The clouds are grey.
Ветер холодный. {Noun,Adj} # The wind is cold.
Дождь стучит по крыше. {Noun,Vb,Prep,Noun} # The rain drums on the roof.
Сегодня хорошая погода. {Date,Adj,Noun} # The weather is nice today.
Гроза приближается. {Noun,Vb} # The thunderstorm is coming.
Луна светит в небе. {Noun,Vb,Prep,Noun} # The moon shines in the sky.
Листья падают осенью. {Noun,Vb,Adv} # The leaves fall in autumn.
Солнце встаёт рано. {Noun,Vb,Adv} # The sun rises early.
Река течёт к морю. {Noun,Vb,Prep,Noun} # The river flows to the sea.
Горы высокие. {Noun,Adj} # The mountains are high.
Птица летит в небе. {Noun,Vb,Prep,Noun} # A bird flies in the sky.
Лес тёмный. {Noun,Adj} # The forest is dark.
Звёзды сияют ночью. {Noun,Vb,Adv} # The stars shine at night.
В июле очень жарко. {Prep,Date,Adv,Adv} # It is very hot in July.
Пчёлы любят цветы. {Noun,Vb,Noun} # Bees like flowers.
Садовник сажает розы. {Noun,Vb,Noun} # The gardener plants roses.
Трава мокрая. {Noun,Adj} # The grass is wet.
Море спокойное этим утром. {Noun,Adj,Det,Noun} # The sea is calm this morning.
Коровы спят на лугу. {Noun,Vb,Prep,Noun} # The cows sleep in the meadow.
Белка лезет на ветку. {Noun,Vb,Prep,Noun} # A squirrel climbs onto the branch.
Туман скрывает дорогу. {Noun,Vb,Noun} # The fog hides the road.
Буря придёт завтра. {Noun,Vb,Date} # The storm will come tomorrow.
Рыбы плавают в реке. {Noun,Vb,Prep,Noun} # The fish swim in the river.
Снег покрывает поля. {Noun,Vb,Noun} # The snow covers the fields.
Деревья теряют листья. {Noun,Vb,Noun} # The trees lose their leaves.
Лиса перебегает тропинку. {Noun,Vb,Noun} # The fox runs across the path.
Зима здесь длинная. {Noun,Adv,Adj} # Winter is long here.
Фермер кормит кур. {Noun,Vb,Noun} # The farmer feeds the hens.

# health and the body
У меня высокая температура. {Prep,Noun,Adj,Noun} # I have a high fever.
Врач осматривает пациента. {Noun,Vb,Noun} # The doctor examines the patient.
Она принимает лекарства. {Noun,Vb,Noun} # She takes her medication.
Он много кашляет. {Noun,Adv,Vb} # He coughs a lot.
Моё колено опухло. {Poss,Noun,Vb} # My knee is swollen.
Тебе нужно больше спать. {Noun,Vb,Adv,Vb} # You need to sleep more.
Стоматолог лечит зуб. {Noun,Vb,Noun} # The dentist treats a tooth.
Мы гуляем каждый день. {Noun,Vb,Det,Noun} # We walk every day.
Аптека открыта. {Noun,Adj} # The pharmacy is open.
Она чувствует себя лучше. {Noun,Vb,Noun,Adv} # She feels better.
У него сломана рука. {Prep,Noun,Adj,Noun} # He has a broken arm.
Дети болеют. {Noun,Vb} # The children are sick.
Я пью много воды. {Noun,Vb,Adv,Noun} # I drink a lot of water.
Больной лежит в постели. {Noun,Vb,Prep,Noun} # The patient stays in bed.
Она бегает каждое утро. {Noun,Vb,Det,Noun} # She runs every morning.
Мои глаза устали. {Poss,Noun,Vb} # My eyes are tired.
Хирург оперирует завтра. {Noun,Vb,Date} # The surgeon operates tomorrow.
Ты дышишь медленно. {Noun,Vb,Adv} # You breathe slowly.
Он носит круглые очки. {Noun,Vb,Adj,Noun} # He wears round glasses.
У меня болит спина. {Prep,Noun,Vb,Noun} # My back hurts.
Мы вызываем скорую помощь. {Noun,Vb,Adj,Noun} # We call an ambulance.
Больница современная. {Noun,Adj} # The hospital is modern.
У неё длинные волосы. {Prep,Noun,Adj,Noun} # She has long hair.
Я вытираю руки. {Noun,Vb,Noun} # I dry my hands.
Ребёнок плачет ночью. {Noun,Vb,Adv} # The baby cries at night.

# shopping and money
Она примеряет чёрную куртку. {Noun,Vb,Adj,Noun} # She tries on a black jacket.
Магазин открывается в девять часов. {Noun,Vb,Prep,Val,Noun} # The store opens at nine o'clock.
Я плачу картой. {Noun,Vb,Noun} # I pay by card.
Эти брюки слишком маленькие. {Det,Noun,Adv,Adj} # These pants are too small.
Мы покупаем подарок для Лены. {Noun,Vb,Noun,Prep,Noun} # We are buying a gift for Lena.
Продавец вежливый. {Noun,Adj} # The salesman is polite.
Цены растут каждый год. {Noun,Vb,Det,Noun} # Prices go up every year.
Ты ищешь белую рубашку. {Noun,Vb,Adj,Noun} # You are looking for a white shirt.
Он считает деньги. {Noun,Vb,Noun} # He counts the money.
Кассир даёт сдачу. {Noun,Vb,Noun} # The cashier gives the change.
Эти часы стоят сто рублей. {Det,Noun,Vb,Val,Noun} # This watch costs a hundred rubles.
Я хочу это серое пальто. {Noun,Vb,Det,Adj,Noun} # I want this grey coat.
На рынке много людей. {Prep,Noun,Adv,Noun} # There are many people at the market.
Она тратит слишком много. {Noun,Vb,Adv,Adv} # She spends too much.
Мы сравниваем цены. {Noun,Vb,Noun} # We compare the prices.
Сумка очень тяжёлая. {Noun,Adv,Adj} # The bag is very heavy.
Они продают свой дом. {Noun,Vb,Poss,Noun} # They are selling their house.
Банк закрывается в полдень. {Noun,Vb,Prep,Noun} # The bank closes at noon.
Ты копишь на путешествие. {Noun,Vb,Prep,Noun} # You are saving for a trip.
Покупатель просит скидку. {Noun,Vb,Noun} # The customer asks for a discount.
Эти сапоги дорогие. {Det,Noun,Adj} # These boots are expensive.
Я ношу тёплый свитер. {Noun,Vb,Adj,Noun} # I am wearing a warm sweater.
Магазин продаёт украшения. {Noun,Vb,Noun} # The shop sells jewellery.
Он покупает два билета. {Noun,Vb,Val,Noun} # He buys two tickets.
Распродажа начинается завтра. {Noun,Vb,Date} # The sale starts tomorrow.
Она выбирает длинное платье. {Noun,Vb,Adj,Noun} # She picks a long dress.
Продавец советует роман. {Noun,Vb,Noun} # The seller recommends a novel.
Мы платим за квартиру. {Noun,Vb,Prep,Noun} # We pay for the apartment.
Эта книга стоит десять рублей. {Det,Noun,Vb,Val,Noun} # This book costs ten rubles.
Счёт большой. {Noun,Adj} # The bill is big.

# family and people
У моей сестры двое детей. {Prep,Poss,Noun,Val,Noun} # My sister has two children.
Мой дядя живёт в деревне. {Poss,Noun,Vb,Prep,Noun} # My uncle lives in the countryside.
Мои двоюродные братья приедут в субботу. {Poss,Adj,Noun,Vb,Prep,Date} # My cousins will arrive on Saturday.
Его тётя очень весёлая. {Poss,Noun,Adv,Adj} # His aunt is very cheerful.
Малыш улыбается маме. {Noun,Vb,Noun} # The baby smiles at his mom.
Наши родители гордятся нами. {Poss,Noun,Vb,Noun} # Our parents are proud of us.
Твой брат моложе. {Poss,Noun,Adj} # Your brother is younger.
Она похожа на отца. {Noun,Adj,Prep,Noun} # She looks like her father.
Они женятся в мае. {Noun,Vb,Prep,Date} # They are getting married in May.
Мой муж хорошо готовит. {Poss,Noun,Adv,Vb} # My husband cooks well.
Его жена врач. {Poss,Noun,Noun} # His wife is a doctor.
Близнецам восемь лет. {Noun,Val,Noun} # The twins are eight years old.
Моя племянница поёт в хоре. {Poss,Noun,Vb,Prep,Noun} # My niece sings in a choir.
Мы приглашаем друзей. {Noun,Vb,Noun} # We invite friends.
Мальчик помогает отцу. {Noun,Vb,Noun} # The boy helps his father.
Ваша дочь очень вежливая. {Poss,Noun,Adv,Adj} # Your daughter is very polite.
Я звоню маме. {Noun,Vb,Noun} # I phone my mom.
Их сын учится в Лондоне. {Poss,Noun,Vb,Prep,Noun} # Their son studies in London.
София целует мужа. {Noun,Vb,Noun} # Sofia kisses her husband.
Соседи устраивают праздник. {Noun,Vb,Noun} # The neighbours are throwing a party.
Мой племянник застенчивый. {Poss,Noun,Adj} # My nephew is shy.
Она сидит с детьми сегодня вечером. {Noun,Vb,Prep,Noun,Date,Adv} # She is babysitting tonight.
Пётр мой старый друг. {Noun,Poss,Adj,Noun} # Pyotr is my old friend.
Ты знаешь мою сестру. {Noun,Vb,Poss,Noun} # You know my sister.
Старик идёт медленно. {Noun,Vb,Adv} # The old man walks slowly.
Девочка много смеётся. {Noun,Adv,Vb} # The girl laughs a lot.
У нас большая семья. {Prep,Noun,Adj,Noun} # We have a big family.
Антон звонит сестре каждое воскресенье. {Noun,Vb,Noun,Det,Date} # Anton calls his sister every Sunday.
Мой старший брат инженер. {Poss,Adj,Noun,Noun} # My older brother is an engineer.
Маша и Дима дружат. {Noun,Conj,Noun,Vb} # Masha and Dima are friends.

# around town
Мэрия сегодня закрыта. {Noun,Date,Adj} # The town hall is closed today.
Мост очень старый. {Noun,Adv,Adj} # The bridge is very old.
Мы живём в центре. {Noun,Vb,Prep,Noun} # We live downtown.
Улица тихая ночью. {Noun,Adj,Adv} # The street is quiet at night.
Он переходит площадь. {Noun,Vb,Noun} # He crosses the square.
Кинотеатр показывает итальянский фильм. {Noun,Vb,Adj,Noun} # The cinema is showing an Italian film.
Магазины закрыты в воскресенье. {Noun,Adj,Prep,Date} # The stores are closed on Sunday.
Она ждёт перед почтой. {Noun,Vb,Prep,Noun} # She waits in front of the post office.
В парке много цветов. {Prep,Noun,Adv,Noun} # There are many flowers in the park.
Я гуляю по старому городу. {Noun,Vb,Prep,Adj,Noun} # I walk around the old town.
Полиция задерживает вора. {Noun,Vb,Noun} # The police arrest a thief.
Музей открывается в нашем районе. {Noun,Vb,Prep,Poss,Noun} # A museum is opening in our neighbourhood.
Улицы узкие. {Noun,Adj} # The streets are narrow.
Деревня спокойная. {Noun,Adj} # The village is peaceful.
Ты живёшь в большом доме. {Noun,Vb,Prep,Adj,Noun} # You live in a big building.
Колокола звонят в полдень. {Noun,Vb,Prep,Noun} # The bells ring at noon.
Замок стоит на холме. {Noun,Vb,Prep,Noun} # The castle stands on a hill.
Мы посещаем Петербург в апреле. {Noun,Vb,Noun,Prep,Date} # We are visiting Petersburg in April.
Фонтан украшает площадь. {Noun,Vb,Noun} # The fountain decorates the square.
Они строят новую школу. {Noun,Vb,Adj,Noun} # They are building a new school.
Мэр открывает стадион. {Noun,Vb,Noun} # The mayor opens the stadium.
Город шумный. {Noun,Adj} # The city is noisy.
Она работает в Минске. {Noun,Vb,Prep,Noun} # She works in Minsk.
Рынок находится около реки. {Noun,Vb,Prep,Noun} # The market is located near the river.
Тротуары широкие. {Noun,Adj} # The sidewalks are wide.
Я хорошо знаю этот район. {Noun,Adv,Vb,Det,Noun} # I know this neighbourhood well.
Кафе открывается на углу улицы. {Noun,Vb,Prep,Noun,Noun} # A café is opening on the street corner.
Сибирь очень большая. {Noun,Adv,Adj} # Siberia is very big.
Россия производит много нефти. {Noun,Vb,Adv,Noun} # Russia produces a lot of oil.
Москва столица России. {Noun,Noun,Noun} # Moscow is the capital of Russia.

# leisure, sport and culture
Мы играем в футбол. {Noun,Vb,Prep,Noun} # We play soccer.
Она плавает очень быстро. {Noun,Vb,Adv,Adv} # She swims very fast.
Он смотрит матч по телевизору. {Noun,Vb,Noun,Prep,Noun} # He watches a game on television.
Я читаю газету. {Noun,Vb,Noun} # I read the newspaper.
Ты слушаешь радио. {Noun,Vb,Noun} # You listen to the radio.
Дети строят замок из песка. {Noun,Vb,Noun,Prep,Noun} # The children build a sandcastle.
Она рисует пейзаж. {Noun,Vb,Noun} # She paints a landscape.
У певца красивый голос. {Prep,Noun,Adj,Noun} # The singer has a beautiful voice.
Он играет в карты с друзьями. {Noun,Vb,Prep,Noun,Prep,Noun} # He plays cards with friends.
Фильм скучный. {Noun,Adj} # The movie is boring.
Я делаю фотографии. {Noun,Vb,Noun} # I take photos.
Команда часто побеждает. {Noun,Adv,Vb} # The team often wins.
Она бежит марафон. {Noun,Vb,Noun} # She runs a marathon.
Концерт заканчивается поздно. {Noun,Vb,Adv} # The concert ends late.
Ты поёшь старую песню. {Noun,Vb,Adj,Noun} # You sing an old song.
Они ловят рыбу в озере. {Noun,Vb,Noun,Prep,Noun} # They fish in the lake.
Мы гуляем в парке. {Noun,Vb,Prep,Noun} # We walk in the park.
Игрок забивает гол. {Noun,Vb,Noun} # The player scores a goal.
Она вяжет шарф. {Noun,Vb,Noun} # She knits a scarf.
Я собираю марки. {Noun,Vb,Noun} # I collect stamps.
Музыкант настраивает гитару. {Noun,Vb,Noun} # The musician tunes the guitar.
Зрители аплодируют. {Noun,Vb} # The audience applauds.
Он пишет стихи. {Noun,Vb,Noun} # He writes poems.
Мы идём на выставку. {Noun,Vb,Prep,Noun} # We are going to an exhibition.
Театр полон сегодня вечером. {Noun,Adj,Date,Adv} # The theatre is full tonight.
Ты бросаешь мяч. {Noun,Vb,Noun} # You throw the ball.
Лошадь прыгает через забор. {Noun,Vb,Prep,Noun} # The horse jumps over the fence.
Спектакль длится три часа. {Noun,Vb,Val,Noun} # The play lasts three hours.
Художник показывает картины. {Noun,Vb,Noun} # The painter shows his paintings.
Мы катаемся на лыжах в феврале. {Noun,Vb,Prep,Noun,Prep,Date} # We ski in February.

# feelings and descriptions
Я доволен. {Noun,Adj} # I am pleased.
Она сегодня грустная. {Noun,Date,Adj} # She is sad today.
Он очень добрый. {Noun,Adv,Adj} # He is very kind.
Мы устали. {Noun,Vb} # We are tired.
Ты смелый. {Noun,Adj} # You are brave.
Дети весёлые. {Noun,Adj} # The children are cheerful.
Эта история правдивая. {Det,Noun,Adj} # This story is true.
Задача простая. {Noun,Adj} # The problem is simple.
Её ответ ясный. {Poss,Noun,Adj} # Her answer is clear.
Моя собака верная. {Poss,Noun,Adj} # My dog is loyal.
Комната тёмная. {Noun,Adj} # The room is dark.
Этот фильм смешной. {Det,Noun,Adj} # This movie is funny.
Она выглядит усталой. {Noun,Vb,Adj} # She looks tired.
Он остаётся спокойным. {Noun,Vb,Adj} # He stays calm.
Твоя идея отличная. {Poss,Noun,Adj} # Your idea is excellent.
Чай горький. {Noun,Adj} # The tea is bitter.
Чемодан лёгкий. {Noun,Adj} # The suitcase is light.
Они очень богатые. {Noun,Adv,Adj} # They are very rich.
Этот стул крепкий. {Det,Noun,Adj} # This chair is sturdy.
Тропа опасная. {Noun,Adj} # The path is dangerous.
Я уверен в ответе. {Noun,Adj,Prep,Noun} # I am sure of the answer.
Она гордится сыном. {Noun,Vb,Noun} # She is proud of her son.
Нож острый. {Noun,Adj} # The knife is sharp.
Вода холодная. {Noun,Adj} # The water is cold.
Мальчик высокий и худой. {Noun,Adj,Conj,Adj} # The boy is tall and thin.
Эта музыка тихая. {Det,Noun,Adj} # This music is quiet.
Он становится нервным. {Noun,Vb,Adj} # He is getting nervous.
Вопрос трудный. {Noun,Adj} # The question is difficult.
Яблоко красное и сладкое. {Noun,Adj,Conj,Adj} # The apple is red and sweet.
Наш учитель строгий, но справедливый. {Poss,Noun,Adj,Conj,Adj} # Our teacher is strict but fair.

# past
Я потерял кошелёк. {Noun,Vb,Noun} # I lost my wallet.
Она продала машину. {Noun,Vb,Noun} # She sold her car.
Мы посетили Рим. {Noun,Vb,Noun} # We visited Rome.
Весь день шёл дождь. {Det,Noun,Vb,Noun} # It rained all day.
Ты хорошо спал. {Noun,Adv,Vb} # You slept well.
Они поели в ресторане. {Noun,Vb,Prep,Noun} # They ate at a restaurant.
Она уехала утром. {Noun,Vb,Adv} # She left in the morning.
Мы ходили на пляж. {Noun,Vb,Prep,Noun} # We went to the beach.
Поезд опоздал. {Noun,Vb} # The train was late.
Я получил письмо. {Noun,Vb,Noun} # I received a letter.
Он написал книгу. {Noun,Vb,Noun} # He wrote a book.
Вы выбрали хорошее вино. {Noun,Vb,Adj,Noun} # You chose a good wine.
Она жила в Киеве. {Noun,Vb,Prep,Noun} # She lived in Kyiv.
Мы играли на улице. {Noun,Vb,Prep,Noun} # We played in the street.
Вчера было холодно. {Date,Vb,Adv} # It was cold yesterday.
Бабушка испекла пирог. {Noun,Vb,Noun} # Grandma baked a pie.
Дети нарисовали дом. {Noun,Vb,Noun} # The children drew a house.
Он забыл зонт. {Noun,Vb,Noun} # He forgot his umbrella.
Мы встретили старого друга. {Noun,Vb,Adj,Noun} # We met an old friend.
Она открыла окно. {Noun,Vb,Noun} # She opened the window.
Я купил новые ботинки. {Noun,Vb,Adj,Noun} # I bought new shoes.
Учитель объяснил правило. {Noun,Vb,Noun} # The teacher explained the rule.
Они построили мост. {Noun,Vb,Noun} # They built a bridge.
Ты видел этот фильм. {Noun,Vb,Det,Noun} # You saw this movie.
Собака съела кость. {Noun,Vb,Noun} # The dog ate the bone.
Мама позвонила вечером. {Noun,Vb,Adv} # Mom called in the evening.
Мы долго ждали автобус. {Noun,Adv,Vb,Noun} # We waited a long time for the bus.
Он пришёл домой поздно. {Noun,Vb,Adv,Adv} # He came home late.
Вчера я читал интересную книгу. {Date,Noun,Vb,Adj,Noun} # Yesterday I read an interesting book.
Летом мы отдыхали на море. {Adv,Noun,Vb,Prep,Noun} # In the summer we vacationed at the seaside.

# future
Я приду завтра. {Noun,Vb,Date} # I will come tomorrow.
Она позвонит вечером. {Noun,Vb,Adv} # She will call in the evening.
Мы купим дом. {Noun,Vb,Noun} # We will buy a house.
В воскресенье будет тепло. {Prep,Date,Vb,Adv} # It will be warm on Sunday.
Ты увидишь друзей в субботу. {Noun,Vb,Noun,Prep,Date} # You will see your friends on Saturday.
Они уедут в январе. {Noun,Vb,Prep,Date} # They will leave in January.
Я буду читать книгу. {Noun,Vb,Vb,Noun} # I will read a book.
Она будет петь на концерте. {Noun,Vb,Vb,Prep,Noun} # She will sing at the concert.
Мы будем обедать дома. {Noun,Vb,Vb,Adv} # We will have lunch at home.
Он станет врачом. {Noun,Vb,Noun} # He will become a doctor.
Завтра я пойду в банк. {Date,Noun,Vb,Prep,Noun} # Tomorrow I will go to the bank.
Дети будут играть во дворе. {Noun,Vb,Vb,Prep,Noun} # The children will play in the yard.
Поезд придёт вовремя. {Noun,Vb,Adv} # The train will arrive on time.
Мы поедем в горы летом. {Noun,Vb,Prep,Noun,Adv} # We will go to the mountains in the summer.
Ты получишь ответ скоро. {Noun,Vb,Noun,Adv} # You will get an answer soon.
Она напишет письмо брату. {Noun,Vb,Noun,Noun} # She will write a letter to her brother.
Я помогу тебе. {Noun,Vb,Noun} # I will help you.
Они будут работать вместе. {Noun,Vb,Vb,Adv} # They will work together.
Магазин откроется в десять часов. {Noun,Vb,Prep,Val,Noun} # The store will open at ten o'clock.
Мы посмотрим этот фильм вечером. {Noun,Vb,Det,Noun,Adv} # We will watch this movie in the evening.

# negation
Он не ест мясо. {Noun,Negative,Vb,Noun} # He does not eat meat.
Я не знаю этот город. {Noun,Negative,Vb,Det,Noun} # I do not know this city.
Она не работает в понедельник. {Noun,Negative,Vb,Prep,Date} # She does not work on Monday.
Мы не выходим сегодня вечером. {Noun,Negative,Vb,Date,Adv} # We are not going out tonight.
Ты не спишь достаточно. {Noun,Negative,Vb,Adv} # You do not sleep enough.
Они никогда не смотрят телевизор. {Noun,Adv,Negative,Vb,Noun} # They never watch television.
Магазин не открыт. {Noun,Negative,Adj} # The store is not open.
Я не люблю кофе. {Noun,Negative,Vb,Noun} # I do not like coffee.
У меня нет времени. {Prep,Noun,Negative,Noun} # I have no time.
В холодильнике нет молока. {Prep,Noun,Negative,Noun} # There is no milk in the fridge.
Он не понимает вопрос. {Noun,Negative,Vb,Noun} # He does not understand the question.
Мы не говорим по-немецки. {Noun,Negative,Vb,Adv} # We do not speak German.
Она не хочет идти в школу. {Noun,Negative,Vb,Vb,Prep,Noun} # She does not want to go to school.
Дети не слушают учителя. {Noun,Negative,Vb,Noun} # The children do not listen to the teacher.
Я не вижу машину. {Noun,Negative,Vb,Noun} # I do not see the car.
Ты не читаешь газеты. {Noun,Negative,Vb,Noun} # You do not read newspapers.
Автобус не пришёл. {Noun,Negative,Vb} # The bus did not come.
Они не купили билеты. {Noun,Negative,Vb,Noun} # They did not buy tickets.
Я ничего не слышу. {Noun,Noun,Negative,Vb} # I do not hear anything.
Никто не отвечает. {Noun,Negative,Vb} # Nobody answers.
Он не был дома. {Noun,Negative,Vb,Adv} # He was not at home.
Мы не будем ждать. {Noun,Negative,Vb,Vb} # We will not wait.
Эта дверь не закрывается. {Det,Noun,Negative,Vb} # This door does not close.
У нас нет собаки. {Prep,Noun,Negative,Noun} # We do not have a dog.
Она не помнит адрес. {Noun,Negative,Vb,Noun} # She does not remember the address.

# questions
Где ты живёшь? {QuestionWord,Noun,Vb} # Where do you live?
Когда приходит поезд? {QuestionWord,Vb,Noun} # When does the train arrive?
Почему ты грустный? {QuestionWord,Noun,Adj} # Why are you sad?
Как поживает твоя мама? {QuestionWord,Vb,Poss,Noun} # How is your mom?
Кто сидит с детьми? {QuestionWord,Vb,Prep,Noun} # Who is watching the children?
Сколько стоит этот хлеб? {QuestionWord,Vb,Det,Noun} # How much is this bread?
Где мои ботинки? {QuestionWord,Poss,Noun} # Where are my shoes?
Ты любишь музыку? {Noun,Vb,Noun} # Do you like music?
Что ты читаешь? {QuestionWord,Noun,Vb} # What are you reading?
Куда они идут? {QuestionWord,Noun,Vb} # Where are they going?
Как тебя зовут? {QuestionWord,Noun,Vb} # What is your name?
Где находится библиотека? {QuestionWord,Vb,Noun} # Where is the library?
Когда начинается урок? {QuestionWord,Vb,Noun} # When does the lesson start?
Кто написал эту книгу? {QuestionWord,Vb,Det,Noun} # Who wrote this book?
Почему она плачет? {QuestionWord,Noun,Vb} # Why is she crying?
Что вы хотите? {QuestionWord,Noun,Vb} # What do you want?
Сколько тебе лет? {QuestionWord,Noun,Noun} # How old are you?
Где работает твой отец? {QuestionWord,Vb,Poss,Noun} # Where does your father work?
Зачем ты купил эту шляпу? {QuestionWord,Noun,Vb,Det,Noun} # Why did you buy this hat?
Кто звонил утром? {QuestionWord,Vb,Adv} # Who called in the morning?
Когда вы уезжаете? {QuestionWord,Noun,Vb} # When are you leaving?
Что лежит на столе? {QuestionWord,Vb,Prep,Noun} # What is on the table?
Как пройти к вокзалу? {QuestionWord,Vb,Prep,Noun} # How do I get to the train station?
Куда ты положил ключи? {QuestionWord,Noun,Vb,Noun} # Where did you put the keys?
Откуда вы приехали? {QuestionWord,Noun,Vb} # Where did you come from?
Вы говорите по-русски? {Noun,Vb,Adv} # Do you speak Russian?
У тебя есть брат? {Prep,Noun,Vb,Noun} # Do you have a brother?
Он дома? {Noun,Adv} # Is he at home?
Где можно купить билеты? {QuestionWord,Vb,Vb,Noun} # Where can one buy tickets?
Кто твой учитель? {QuestionWord,Poss,Noun} # Who is your teacher?
Что она сказала? {QuestionWord,Noun,Vb} # What did she say?
Когда открывается музей? {QuestionWord,Vb,Noun} # When does the museum open?
Почему дети не спят? {QuestionWord,Noun,Negative,Vb} # Why are the children not sleeping?
Сколько стоит билет? {QuestionWord,Vb,Noun} # How much is a ticket?
Как дела? {QuestionWord,Noun} # How are things?

# imperatives and greetings
Закрой дверь. {Vb,Noun} # Close the door.
Дайте мне ваш адрес. {Vb,Noun,Poss,Noun} # Give me your address.
Не трогайте эту картину. {Negative,Vb,Det,Noun} # Do not touch this painting.
Открой окно, пожалуйста. {Vb,Noun,Expr} # Open the window, please.
Садитесь здесь. {Vb,Adv} # Sit here.
Помоги мне. {Vb,Noun} # Help me.
Позвони маме вечером. {Vb,Noun,Adv} # Call mom in the evening.
Не кричи. {Negative,Vb} # Do not shout.
Принеси воды. {Vb,Noun} # Bring some water.
Читайте текст внимательно. {Vb,Noun,Adv} # Read the text carefully.
Вымой руки. {Vb,Noun} # Wash your hands.
Иди домой. {Vb,Adv} # Go home.
Подождите минуту. {Vb,Noun} # Wait a minute.
Напиши мне письмо. {Vb,Noun,Noun} # Write me a letter.
Не забудь ключи. {Negative,Vb,Noun} # Do not forget the keys.
Слушайте учителя. {Vb,Noun} # Listen to the teacher.
Выключи телевизор. {Vb,Noun} # Turn off the television.
Покажите паспорт, пожалуйста. {Vb,Noun,Expr} # Show your passport, please.
Возьми зонт. {Vb,Noun} # Take an umbrella.
Не опаздывай. {Negative,Vb} # Do not be late.
Скажи правду. {Vb,Noun} # Tell the truth.
Купи хлеб и молоко. {Vb,Noun,Conj,Noun} # Buy bread and milk.
Спасибо за помощь. {Expr,Prep,Noun} # Thank you for the help.
Здравствуйте, как дела? {Expr,QuestionWord,Noun} # Hello, how are things?
Привет, где ты был? {Expr,QuestionWord,Noun,Vb} # Hi, where were you?

# ===== level 2: slightly longer sentences =====

# at home
Моя младшая сестра долго искала свои тёплые перчатки. {Poss,Adj,Noun,Adv,Vb,Poss,Adj,Noun} # My younger sister looked for her warm gloves for a long time.
Мы поставили новый книжный шкаф возле окна. {Noun,Vb,Adj,Adj,Noun,Prep,Noun} # We put the new bookcase next to the window.
Отец повесил тяжёлое зеркало над старым комодом. {Noun,Vb,Adj,Noun,Prep,Adj,Noun} # Father hung the heavy mirror above the old dresser.
В нашей маленькой спальне всегда тихо и уютно. {Prep,Poss,Adj,Noun,Adv,Adv,Conj,Adv} # It is always quiet and cozy in our small bedroom.
Бабушка аккуратно сложила чистые полотенца на полку. {Noun,Adv,Vb,Adj,Noun,Prep,Noun} # Grandma neatly put the clean towels on the shelf.
Я должен вынести мусор перед ужином. {Noun,Vb,Vb,Noun,Prep,Noun} # I have to take out the trash before dinner.
Дети разбросали игрушки по всей квартире. {Noun,Vb,Noun,Prep,Det,Noun} # The children scattered toys all over the apartment.
Когда я прихожу домой, собака радостно встречает меня. {Conj,Noun,Vb,Adv,Noun,Adv,Vb,Noun} # When I come home, the dog greets me happily.
Старый кран на кухне опять течёт. {Adj,Noun,Prep,Noun,Adv,Vb} # The old tap in the kitchen is leaking again.
Мама попросила меня протереть пыль в гостиной. {Noun,Vb,Noun,Vb,Noun,Prep,Noun} # Mom asked me to wipe the dust in the living room.
Мы купили мягкий ковёр для детской комнаты. {Noun,Vb,Adj,Noun,Prep,Adj,Noun} # We bought a soft carpet for the children's room.
Сосед сверху часто слушает громкую музыку по ночам. {Noun,Adv,Adv,Vb,Adj,Noun,Prep,Noun} # The upstairs neighbour often listens to loud music at night.
Я забыл выключить утюг и вернулся домой. {Noun,Vb,Vb,Noun,Conj,Vb,Adv} # I forgot to turn off the iron and went back home.
На балконе стоят два деревянных стула и маленький столик. {Prep,Noun,Vb,Val,Adj,Noun,Conj,Adj,Noun} # There are two wooden chairs and a small table on the balcony.
Брат починил сломанную ручку входной двери. {Noun,Vb,Adj,Noun,Adj,Noun} # My brother fixed the broken handle of the front door.
Зимой мы плотно закрываем все окна в доме. {Adv,Noun,Adv,Vb,Det,Noun,Prep,Noun} # In winter we close all the windows in the house tightly.
Ей нужно постирать постельное бельё до выходных. {Noun,Vb,Vb,Adj,Noun,Prep,Noun} # She needs to wash the bed linen before the weekend.
Кот спрятался под диваном, потому что испугался грозы. {Noun,Vb,Prep,Noun,Conj,Conj,Vb,Noun} # The cat hid under the sofa because it was scared of the thunderstorm.
Мы живём на пятом этаже высокого кирпичного дома. {Noun,Vb,Prep,Val,Noun,Adj,Adj,Noun} # We live on the fifth floor of a tall brick building.
Дедушка каждый вечер читает газету в своём любимом кресле. {Noun,Det,Noun,Vb,Noun,Prep,Poss,Adj,Noun} # Grandpa reads the newspaper in his favourite armchair every evening.
Я хочу переставить письменный стол ближе к окну. {Noun,Vb,Vb,Adj,Noun,Adv,Prep,Noun} # I want to move the desk closer to the window.
В ванной комнате перегорела яркая лампочка. {Prep,Adj,Noun,Vb,Adj,Noun} # The bright light bulb in the bathroom burned out.

# food and cooking
Мама испекла вкусный яблочный пирог к празднику. {Noun,Vb,Adj,Adj,Noun,Prep,Noun} # Mom baked a tasty apple pie for the holiday.
Я обычно добавляю немного мёда в горячий чай. {Noun,Adv,Vb,Adv,Noun,Prep,Adj,Noun} # I usually add a little honey to hot tea.
Повар мелко нарезал свежие огурцы и сладкий перец. {Noun,Adv,Vb,Adj,Noun,Conj,Adj,Noun} # The cook finely chopped fresh cucumbers and sweet pepper.
Мы заказали большую пиццу с грибами и сыром. {Noun,Vb,Adj,Noun,Prep,Noun,Conj,Noun} # We ordered a large pizza with mushrooms and cheese.
Этот густой суп нужно варить на медленном огне. {Det,Adj,Noun,Vb,Vb,Prep,Adj,Noun} # This thick soup has to be cooked over low heat.
Официант принёс нам холодную воду и меню. {Noun,Vb,Noun,Adj,Noun,Conj,Noun} # The waiter brought us cold water and the menu.
Дети не хотят есть варёную морковь. {Noun,Negative,Vb,Vb,Adj,Noun} # The children do not want to eat boiled carrots.
Я купил на рынке спелые помидоры и свежую зелень. {Noun,Vb,Prep,Noun,Adj,Noun,Conj,Adj,Noun} # I bought ripe tomatoes and fresh herbs at the market.
Бабушка всегда кладёт в тесто щепотку соли. {Noun,Adv,Vb,Prep,Noun,Noun,Noun} # Grandma always puts a pinch of salt in the dough.
После обеда мы пили кофе с шоколадным тортом. {Prep,Noun,Noun,Vb,Noun,Prep,Adj,Noun} # After lunch we drank coffee with chocolate cake.
Если добавить больше сахара, варенье будет слишком сладким. {Conj,Vb,Adv,Noun,Noun,Vb,Adv,Adj} # If you add more sugar, the jam will be too sweet.
Он быстро съел тарелку горячей гречневой каши. {Noun,Adv,Vb,Noun,Adj,Adj,Noun} # He quickly ate a plate of hot buckwheat porridge.
Жареная рыба с картошкой была очень вкусной. {Adj,Noun,Prep,Noun,Vb,Adv,Adj} # The fried fish with potatoes was very tasty.
Я не люблю слишком острые блюда. {Noun,Negative,Vb,Adv,Adj,Noun} # I do not like dishes that are too spicy.
Сестра приготовила лёгкий салат из капусты и яблок. {Noun,Vb,Adj,Noun,Prep,Noun,Conj,Noun} # My sister made a light salad of cabbage and apples.
В этом маленьком кафе подают отличные блины со сметаной. {Prep,Det,Adj,Noun,Vb,Adj,Noun,Prep,Noun} # This little café serves excellent pancakes with sour cream.
Нам нужно купить масло, яйца и муку. {Noun,Vb,Vb,Noun,Noun,Conj,Noun} # We need to buy butter, eggs and flour.
Папа жарит мясо на углях во дворе. {Noun,Vb,Noun,Prep,Noun,Prep,Noun} # Dad grills meat over coals in the yard.
Молоко, которое я купил вчера, уже прокисло. {Noun,Noun,Noun,Vb,Date,Adv,Vb} # The milk that I bought yesterday has already gone sour.
Она медленно помешивает густой соус деревянной ложкой. {Noun,Adv,Vb,Adj,Noun,Adj,Noun} # She slowly stirs the thick sauce with a wooden spoon.
Чёрный хлеб лежит в верхнем ящике стола. {Adj,Noun,Vb,Prep,Adj,Noun,Noun} # The black bread is in the top drawer of the table.

# work
Наш новый начальник требует точных отчётов каждую неделю. {Poss,Adj,Noun,Vb,Adj,Noun,Det,Noun} # Our new boss demands accurate reports every week.
Я отправил важное письмо главному инженеру завода. {Noun,Vb,Adj,Noun,Adj,Noun,Noun} # I sent an important letter to the chief engineer of the plant.
Она работает переводчиком в крупной торговой компании. {Noun,Vb,Noun,Prep,Adj,Adj,Noun} # She works as a translator at a large trading company.
Коллеги долго обсуждали условия нового договора. {Noun,Adv,Vb,Noun,Adj,Noun} # The colleagues discussed the terms of the new contract for a long time.
Мне нужно закончить эту срочную работу до пятницы. {Noun,Vb,Vb,Det,Adj,Noun,Prep,Date} # I need to finish this urgent work by Friday.
Бухгалтер внимательно проверил все счета за прошлый месяц. {Noun,Adv,Vb,Det,Noun,Prep,Adj,Noun} # The accountant carefully checked all the invoices for last month.
Он опоздал на совещание, потому что сломался автобус. {Noun,Vb,Prep,Noun,Conj,Conj,Vb,Noun} # He was late for the meeting because the bus broke down.
Мы должны подготовить подробный план к понедельнику. {Noun,Vb,Vb,Adj,Noun,Prep,Date} # We have to prepare a detailed plan by Monday.
Молодая медсестра осторожно сделала укол пожилому пациенту. {Adj,Noun,Adv,Vb,Noun,Adj,Noun} # The young nurse carefully gave the elderly patient an injection.
Директор пригласил всех сотрудников в большой зал. {Noun,Vb,Det,Noun,Prep,Adj,Noun} # The director invited all the employees into the big hall.
Я хочу найти работу ближе к дому. {Noun,Vb,Vb,Noun,Adv,Prep,Noun} # I want to find a job closer to home.
Строители уже закончили крышу и начали красить стены. {Noun,Adv,Vb,Noun,Conj,Vb,Vb,Noun} # The builders have already finished the roof and started painting the walls.
Продавец вежливо ответил на вопрос покупателя. {Noun,Adv,Vb,Prep,Noun,Noun} # The salesman politely answered the customer's question.
Когда начальник уехал, в офисе стало спокойнее. {Conj,Noun,Vb,Prep,Noun,Vb,Adv} # When the boss left, it became calmer in the office.
Она получила хорошую должность в городской больнице. {Noun,Vb,Adj,Noun,Prep,Adj,Noun} # She got a good position at the city hospital.
Водитель грузовика осторожно объехал глубокую яму. {Noun,Noun,Adv,Vb,Adj,Noun} # The truck driver carefully drove around the deep pothole.
Программист исправил ошибку, которая мешала работе сайта. {Noun,Vb,Noun,Noun,Vb,Noun,Noun} # The programmer fixed the bug that was interfering with the website.
Мой отец тридцать лет проработал на железной дороге. {Poss,Noun,Val,Noun,Vb,Prep,Adj,Noun} # My father worked on the railway for thirty years.
Секретарь записала номер телефона в толстый блокнот. {Noun,Vb,Noun,Noun,Prep,Adj,Noun} # The secretary wrote the phone number in a thick notebook.
Завтра я буду работать дома до вечера. {Date,Noun,Vb,Vb,Adv,Prep,Noun} # Tomorrow I will work at home until the evening.

# school
Учительница терпеливо объясняла трудное правило всему классу. {Noun,Adv,Vb,Adj,Noun,Det,Noun} # The teacher patiently explained the difficult rule to the whole class.
Мой сын забыл дома тетрадь по математике. {Poss,Noun,Vb,Adv,Noun,Prep,Noun} # My son forgot his maths notebook at home.
Студенты внимательно слушали лекцию известного профессора. {Noun,Adv,Vb,Noun,Adj,Noun} # The students listened attentively to the famous professor's lecture.
Я должен выучить длинное стихотворение к четвергу. {Noun,Vb,Vb,Adj,Noun,Prep,Date} # I have to learn a long poem by Thursday.
Она хорошо сдала экзамен, потому что много занималась. {Noun,Adv,Vb,Noun,Conj,Conj,Adv,Vb} # She passed the exam well because she studied a lot.
На уроке истории мы говорили о древних городах. {Prep,Noun,Noun,Noun,Vb,Prep,Adj,Noun} # In history class we talked about ancient cities.
Дети аккуратно сложили цветные карандаши в коробку. {Noun,Adv,Vb,Adj,Noun,Prep,Noun} # The children neatly put the coloured pencils in the box.
Школьная библиотека закрывается раньше, чем столовая. {Adj,Noun,Vb,Adv,Conj,Noun} # The school library closes earlier than the canteen.
Преподаватель задал нам написать короткое сочинение о лете. {Noun,Vb,Noun,Vb,Adj,Noun,Prep,Noun} # The teacher assigned us to write a short essay about summer.
Мальчик быстро решил сложную задачу у доски. {Noun,Adv,Vb,Adj,Noun,Prep,Noun} # The boy quickly solved the difficult problem at the blackboard.
После уроков ученики убирают кабинет и поливают цветы. {Prep,Noun,Noun,Vb,Noun,Conj,Vb,Noun} # After lessons the pupils tidy the classroom and water the flowers.
Дочка хочет изучать немецкий язык в университете. {Noun,Vb,Vb,Adj,Noun,Prep,Noun} # My daughter wants to study German at university.
Я не понял последнюю тему и спросил учителя. {Noun,Negative,Vb,Adj,Noun,Conj,Vb,Noun} # I did not understand the last topic and asked the teacher.
Первоклассники учатся писать буквы в тонких тетрадях. {Noun,Vb,Vb,Noun,Prep,Adj,Noun} # The first-graders are learning to write letters in thin notebooks.
Наш класс поедет на экскурсию в исторический музей. {Poss,Noun,Vb,Prep,Noun,Prep,Adj,Noun} # Our class will go on a trip to the history museum.
Учебник, который я потерял, лежал под кроватью. {Noun,Noun,Noun,Vb,Vb,Prep,Noun} # The textbook that I lost was lying under the bed.
Она старше своей соседки по парте. {Noun,Adj,Poss,Noun,Prep,Noun} # She is older than her desk mate.
Директор школы поздравил лучших учеников с победой. {Noun,Noun,Vb,Adj,Noun,Prep,Noun} # The school principal congratulated the best pupils on the victory.
Мы долго готовились к трудной контрольной работе. {Noun,Adv,Vb,Prep,Adj,Adj,Noun} # We prepared for the difficult test for a long time.
Если ты будешь стараться, ты получишь хорошие оценки. {Conj,Noun,Vb,Vb,Noun,Vb,Adj,Noun} # If you try hard, you will get good marks.
Маленькая девочка громко читала сказку перед классом. {Adj,Noun,Adv,Vb,Noun,Prep,Noun} # The little girl read a fairy tale aloud in front of the class.

# travel and transport
Мы долго ждали ночной поезд на холодной платформе. {Noun,Adv,Vb,Adj,Noun,Prep,Adj,Noun} # We waited a long time for the night train on the cold platform.
Самолёт приземлился в аэропорту на час позже. {Noun,Vb,Prep,Noun,Prep,Noun,Adv} # The plane landed at the airport an hour later.
Туристы медленно поднимались по узкой горной тропе. {Noun,Adv,Vb,Prep,Adj,Adj,Noun} # The tourists slowly climbed the narrow mountain trail.
Я забронировал уютный номер с видом на море. {Noun,Vb,Adj,Noun,Prep,Noun,Prep,Noun} # I booked a cozy room with a sea view.
Водитель такси помог нам донести тяжёлые чемоданы. {Noun,Noun,Vb,Noun,Vb,Adj,Noun} # The taxi driver helped us carry the heavy suitcases.
Летом мы хотим поехать на машине к озеру. {Adv,Noun,Vb,Vb,Prep,Noun,Prep,Noun} # In summer we want to drive to the lake.
Автобус остановился возле маленькой деревенской церкви. {Noun,Vb,Prep,Adj,Adj,Noun} # The bus stopped near a small village church.
Она потеряла билет и купила новый в кассе. {Noun,Vb,Noun,Conj,Vb,Adj,Prep,Noun} # She lost her ticket and bought a new one at the ticket office.
Дорога через лес была длинной и опасной. {Noun,Prep,Noun,Vb,Adj,Conj,Adj} # The road through the forest was long and dangerous.
Когда корабль вышел из порта, начался сильный дождь. {Conj,Noun,Vb,Prep,Noun,Vb,Adj,Noun} # When the ship left the port, heavy rain started.
Мы сняли небольшой домик недалеко от пляжа. {Noun,Vb,Adj,Noun,Adv,Prep,Noun} # We rented a small cottage not far from the beach.
Пассажиры спокойно сидели в зале ожидания. {Noun,Adv,Vb,Prep,Noun,Noun} # The passengers sat calmly in the waiting room.
Проводник проверил наши документы и пожелал приятной поездки. {Noun,Vb,Poss,Noun,Conj,Vb,Adj,Noun} # The conductor checked our documents and wished us a pleasant trip.
На велосипеде можно доехать до реки за полчаса. {Prep,Noun,Vb,Vb,Prep,Noun,Prep,Noun} # You can get to the river by bike in half an hour.
Гостиница, где мы остановились, находится в центре города. {Noun,Conj,Noun,Vb,Vb,Prep,Noun,Noun} # The hotel where we stayed is in the city centre.
Он положил паспорт и деньги во внутренний карман куртки. {Noun,Vb,Noun,Conj,Noun,Prep,Adj,Noun,Noun} # He put his passport and money in the inside pocket of his jacket.
Поезд идёт быстрее, чем старый автобус. {Noun,Vb,Adv,Conj,Adj,Noun} # The train goes faster than the old bus.
Мы должны выехать рано, чтобы успеть на паром. {Noun,Vb,Vb,Adv,Conj,Vb,Prep,Noun} # We have to leave early to catch the ferry.
Гид интересно рассказывал о старинной крепости. {Noun,Adv,Vb,Prep,Adj,Noun} # The guide talked about the ancient fortress in an interesting way.
В субботу мы поедем к бабушке в деревню. {Prep,Date,Noun,Vb,Prep,Noun,Prep,Noun} # On Saturday we will go to grandma's in the village.

# weather and nature
Сильный ветер сорвал жёлтые листья с высоких берёз. {Adj,Noun,Vb,Adj,Noun,Prep,Adj,Noun} # A strong wind tore the yellow leaves off the tall birches.
Утром над тихим озером поднимался густой туман. {Adv,Prep,Adj,Noun,Vb,Adj,Noun} # In the morning a thick fog rose over the quiet lake.
После тёплого дождя в лесу выросло много грибов. {Prep,Adj,Noun,Prep,Noun,Vb,Adv,Noun} # After the warm rain many mushrooms grew in the forest.
Яркое солнце быстро растопило последний снег во дворе. {Adj,Noun,Adv,Vb,Adj,Noun,Prep,Noun} # The bright sun quickly melted the last snow in the yard.
Маленькая серая птица свила гнездо под крышей сарая. {Adj,Adj,Noun,Vb,Noun,Prep,Noun,Noun} # A small grey bird built a nest under the roof of the shed.
Осенью холодный дождь идёт почти каждый день. {Adv,Adj,Noun,Vb,Adv,Det,Noun} # In autumn cold rain falls almost every day.
Река разлилась и затопила низкие луга. {Noun,Vb,Conj,Vb,Adj,Noun} # The river overflowed and flooded the low meadows.
Мы увидели в поле рыжую лису с пушистым хвостом. {Noun,Vb,Prep,Noun,Adj,Noun,Prep,Adj,Noun} # We saw a red fox with a fluffy tail in the field.
Когда выпал первый снег, дети побежали на улицу. {Conj,Vb,Val,Noun,Noun,Vb,Prep,Noun} # When the first snow fell, the children ran outside.
Высокие сосны тихо шумели на холодном ветру. {Adj,Noun,Adv,Vb,Prep,Adj,Noun} # The tall pines rustled quietly in the cold wind.
Сегодня ночью будет сильный мороз. {Date,Adv,Vb,Adj,Noun} # There will be a hard frost tonight.
Над зелёным лугом летали разноцветные бабочки. {Prep,Adj,Noun,Vb,Adj,Noun} # Colourful butterflies flew over the green meadow.
Старый дуб у дороги упал во время бури. {Adj,Noun,Prep,Noun,Vb,Prep,Noun,Noun} # The old oak by the road fell during the storm.
Весной ручьи быстро бегут с гор в долину. {Adv,Noun,Adv,Vb,Prep,Noun,Prep,Noun} # In spring the streams run quickly from the mountains into the valley.
Тёмные тучи закрыли небо, и стало прохладно. {Adj,Noun,Vb,Noun,Conj,Vb,Adv} # Dark clouds covered the sky, and it became cool.
Рыбаки рано утром вышли в открытое море. {Noun,Adv,Adv,Vb,Prep,Adj,Noun} # The fishermen went out to the open sea early in the morning.
Этот горный воздух чище, чем городской. {Det,Adj,Noun,Adj,Conj,Adj} # This mountain air is cleaner than the city air.
Корова медленно жуёт сочную траву на лугу. {Noun,Adv,Vb,Adj,Noun,Prep,Noun} # The cow slowly chews the juicy grass in the meadow.
Если завтра будет солнечно, мы пойдём в лес. {Conj,Date,Vb,Adv,Noun,Vb,Prep,Noun} # If it is sunny tomorrow, we will go to the forest.
Белка ловко прыгнула с ветки на ветку. {Noun,Adv,Vb,Prep,Noun,Prep,Noun} # The squirrel nimbly jumped from branch to branch.

# health and the body
Врач внимательно осмотрел больное горло ребёнка. {Noun,Adv,Vb,Adj,Noun,Noun} # The doctor carefully examined the child's sore throat.
Мне нужно принимать эти таблетки три раза в день. {Noun,Vb,Vb,Det,Noun,Val,Noun,Prep,Noun} # I need to take these pills three times a day.
У дедушки сильно болит правое колено. {Prep,Noun,Adv,Vb,Adj,Noun} # Grandpa's right knee hurts badly.
Она каждое утро делает лёгкую зарядку на балконе. {Noun,Det,Noun,Vb,Adj,Noun,Prep,Noun} # Every morning she does light exercises on the balcony.
Медсестра измерила температуру и дала мне лекарство. {Noun,Vb,Noun,Conj,Vb,Noun,Noun} # The nurse took my temperature and gave me medicine.
После долгой болезни он чувствует себя слабым. {Prep,Adj,Noun,Noun,Vb,Noun,Adj} # After a long illness he feels weak.
Тебе нельзя поднимать тяжёлые сумки. {Noun,Vb,Vb,Adj,Noun} # You must not lift heavy bags.
Я простудился, потому что гулял без шапки. {Noun,Vb,Conj,Conj,Vb,Prep,Noun} # I caught a cold because I walked without a hat.
Стоматолог быстро вылечил мой больной зуб. {Noun,Adv,Vb,Poss,Adj,Noun} # The dentist quickly treated my bad tooth.
Мальчик упал с велосипеда и поцарапал локоть. {Noun,Vb,Prep,Noun,Conj,Vb,Noun} # The boy fell off his bike and scratched his elbow.
Свежий воздух и крепкий сон полезны для здоровья. {Adj,Noun,Conj,Adj,Noun,Adj,Prep,Noun} # Fresh air and sound sleep are good for your health.
Врач посоветовал ей больше гулять и меньше работать. {Noun,Vb,Noun,Adv,Vb,Conj,Adv,Vb} # The doctor advised her to walk more and work less.
У меня весь день кружится голова. {Prep,Noun,Det,Noun,Vb,Noun} # I have been dizzy all day.
Бабушка плохо слышит левым ухом. {Noun,Adv,Vb,Adj,Noun} # Grandma hears poorly with her left ear.
Когда я устаю, у меня болят глаза. {Conj,Noun,Vb,Prep,Noun,Vb,Noun} # When I get tired, my eyes hurt.
Она должна лежать в постели до конца недели. {Noun,Vb,Vb,Prep,Noun,Prep,Noun,Noun} # She has to stay in bed until the end of the week.
Аптекарь объяснил, что этот сироп нужно пить после еды. {Noun,Vb,Conj,Det,Noun,Vb,Vb,Prep,Noun} # The pharmacist explained that this syrup should be taken after meals.
Мой брат бегает по парку перед работой. {Poss,Noun,Vb,Prep,Noun,Prep,Noun} # My brother runs in the park before work.
Горячий чай с лимоном помогает при простуде. {Adj,Noun,Prep,Noun,Vb,Prep,Noun} # Hot tea with lemon helps with a cold.

# shopping and money
Она долго выбирала тёплое зимнее пальто в магазине. {Noun,Adv,Vb,Adj,Adj,Noun,Prep,Noun} # She spent a long time choosing a warm winter coat in the store.
Эти кожаные ботинки стоят дороже, чем кроссовки. {Det,Adj,Noun,Vb,Adv,Conj,Noun} # These leather boots cost more than sneakers.
Я заплатил за продукты банковской картой. {Noun,Vb,Prep,Noun,Adj,Noun} # I paid for the groceries with a bank card.
Продавщица завернула подарок в красивую бумагу. {Noun,Vb,Noun,Prep,Adj,Noun} # The saleswoman wrapped the gift in pretty paper.
Мы купили детям новые школьные рюкзаки. {Noun,Vb,Noun,Adj,Adj,Noun} # We bought the children new school backpacks.
В этом большом магазине всегда длинная очередь в кассу. {Prep,Det,Adj,Noun,Adv,Adj,Noun,Prep,Noun} # There is always a long line for the checkout in this big store.
Он хочет вернуть куртку, потому что она слишком узкая. {Noun,Vb,Vb,Noun,Conj,Conj,Noun,Adv,Adj} # He wants to return the jacket because it is too tight.
Мне нужна удобная обувь для долгих прогулок. {Noun,Vb,Adj,Noun,Prep,Adj,Noun} # I need comfortable shoes for long walks.
Цены на овощи и фрукты снова выросли. {Noun,Prep,Noun,Conj,Noun,Adv,Vb} # The prices of vegetables and fruit have gone up again.
Мама отдала старую одежду в благотворительный фонд. {Noun,Vb,Adj,Noun,Prep,Adj,Noun} # Mom gave the old clothes to a charity.
Покупатель попросил показать серебряное кольцо с камнем. {Noun,Vb,Vb,Adj,Noun,Prep,Noun} # The customer asked to see the silver ring with a stone.
Я не нашёл нужный размер и ушёл без покупки. {Noun,Negative,Vb,Adj,Noun,Conj,Vb,Prep,Noun} # I did not find the right size and left without buying anything.
Мы копим деньги на новую стиральную машину. {Noun,Vb,Noun,Prep,Adj,Adj,Noun} # We are saving money for a new washing machine.
Шерстяной шарф, который ты подарил, очень тёплый. {Adj,Noun,Noun,Noun,Vb,Adv,Adj} # The woollen scarf that you gave me is very warm.
Кассир дал мне сдачу мелкими монетами. {Noun,Vb,Noun,Noun,Adj,Noun} # The cashier gave me my change in small coins.
Сестра примерила три платья и выбрала синее. {Noun,Vb,Val,Noun,Conj,Vb,Adj} # My sister tried on three dresses and chose the blue one.
Этот телефон дешевле, но у него слабая батарея. {Det,Noun,Adj,Conj,Prep,Noun,Adj,Noun} # This phone is cheaper, but it has a weak battery.
Мы заказали мебель через интернет на прошлой неделе. {Noun,Vb,Noun,Prep,Noun,Prep,Adj,Noun} # We ordered furniture online last week.

# family and people
Мой старший брат женился на своей школьной подруге. {Poss,Adj,Noun,Vb,Prep,Poss,Adj,Noun} # My older brother married his school friend.
Бабушка часто рассказывает нам истории о своём детстве. {Noun,Adv,Vb,Noun,Noun,Prep,Poss,Noun} # Grandma often tells us stories about her childhood.
Наши соседи пригласили нас на семейный ужин. {Poss,Noun,Vb,Noun,Prep,Adj,Noun} # Our neighbours invited us to a family dinner.
Родители гордятся успехами своей младшей дочери. {Noun,Vb,Noun,Poss,Adj,Noun} # The parents are proud of their younger daughter's achievements.
Дядя подарил мне старинные часы на день рождения. {Noun,Vb,Noun,Adj,Noun,Prep,Noun,Noun} # My uncle gave me an antique clock for my birthday.
Она похожа на мать, а её брат похож на отца. {Noun,Adj,Prep,Noun,Conj,Poss,Noun,Adj,Prep,Noun} # She looks like her mother, and her brother looks like their father.
Мы редко видимся, потому что живём в разных городах. {Noun,Adv,Vb,Conj,Conj,Vb,Prep,Adj,Noun} # We rarely see each other because we live in different cities.
Дети помогли дедушке собрать яблоки в саду. {Noun,Vb,Noun,Vb,Noun,Prep,Noun} # The children helped grandpa pick apples in the garden.
Моя тётя вышла замуж за военного врача. {Poss,Noun,Vb,Adv,Prep,Adj,Noun} # My aunt married an army doctor.
Отец учит сына кататься на двухколёсном велосипеде. {Noun,Vb,Noun,Vb,Prep,Adj,Noun} # The father is teaching his son to ride a two-wheeled bicycle.
Когда родилась сестра, мне было пять лет. {Conj,Vb,Noun,Noun,Vb,Val,Noun} # When my sister was born, I was five years old.
Его жена моложе его на три года. {Poss,Noun,Adj,Noun,Prep,Val,Noun} # His wife is three years younger than him.
Вся семья собралась за большим круглым столом. {Det,Noun,Vb,Prep,Adj,Adj,Noun} # The whole family gathered around the big round table.
Друзья поздравили её с рождением второго ребёнка. {Noun,Vb,Noun,Prep,Noun,Val,Noun} # Friends congratulated her on the birth of her second child.
Я давно не видел своего двоюродного брата. {Noun,Adv,Negative,Vb,Poss,Adj,Noun} # I have not seen my cousin for a long time.
Мать ласково обняла грустную дочь. {Noun,Adv,Vb,Adj,Noun} # The mother tenderly hugged her sad daughter.
Наш дедушка в молодости служил на флоте. {Poss,Noun,Prep,Noun,Vb,Prep,Noun} # Our grandfather served in the navy in his youth.
Девочка, которая живёт напротив, учится с моим сыном. {Noun,Noun,Vb,Adv,Vb,Prep,Poss,Noun} # The girl who lives across the street studies with my son.
Они хотят переехать ближе к пожилым родителям. {Noun,Vb,Vb,Adv,Prep,Adj,Noun} # They want to move closer to their elderly parents.
Младшие дети ложатся спать в девять часов. {Adj,Noun,Vb,Vb,Prep,Val,Noun} # The younger children go to bed at nine o'clock.

# around town
Новый торговый центр построили рядом с вокзалом. {Adj,Adj,Noun,Vb,Adv,Prep,Noun} # The new shopping centre was built next to the train station.
По утрам на главной улице всегда большие пробки. {Prep,Noun,Prep,Adj,Noun,Adv,Adj,Noun} # In the mornings there are always big traffic jams on the main street.
Мы гуляли по набережной и кормили уток. {Noun,Vb,Prep,Noun,Conj,Vb,Noun} # We walked along the embankment and fed the ducks.
Старый каменный мост соединяет два берега реки. {Adj,Adj,Noun,Vb,Val,Noun,Noun} # The old stone bridge connects the two banks of the river.
В городском парке поставили новые деревянные скамейки. {Prep,Adj,Noun,Vb,Adj,Adj,Noun} # New wooden benches were put in the city park.
Почта находится между аптекой и книжным магазином. {Noun,Vb,Prep,Noun,Conj,Adj,Noun} # The post office is between the pharmacy and the bookstore.
Рабочие быстро отремонтировали дорогу возле школы. {Noun,Adv,Vb,Noun,Prep,Noun} # The workers quickly repaired the road near the school.
На центральной площади вечером играет уличный оркестр. {Prep,Adj,Noun,Adv,Vb,Adj,Noun} # In the evening a street band plays in the central square.
Я обычно оставляю машину на платной стоянке. {Noun,Adv,Vb,Noun,Prep,Adj,Noun} # I usually leave the car in a paid car park.
Этот тихий район нравится молодым семьям. {Det,Adj,Noun,Vb,Adj,Noun} # Young families like this quiet neighbourhood.
Пожарные приехали через пять минут после звонка. {Noun,Vb,Prep,Val,Noun,Prep,Noun} # The firefighters arrived five minutes after the call.
Дом, в котором я вырос, стоит на окраине города. {Noun,Prep,Noun,Noun,Vb,Vb,Prep,Noun,Noun} # The house where I grew up stands on the edge of town.
Трамвай медленно повернул на узкую боковую улицу. {Noun,Adv,Vb,Prep,Adj,Adj,Noun} # The tram slowly turned onto a narrow side street.
Около нашего дома открыли круглосуточную аптеку. {Prep,Poss,Noun,Vb,Adj,Noun} # A 24-hour pharmacy opened near our house.
Полицейский вежливо показал туристам дорогу к музею. {Noun,Adv,Vb,Noun,Noun,Prep,Noun} # The policeman politely showed the tourists the way to the museum.
В старом городе много маленьких уютных кафе. {Prep,Adj,Noun,Adv,Adj,Adj,Noun} # There are many small cozy cafés in the old town.
Мы живём далеко от центра, но рядом с метро. {Noun,Vb,Adv,Prep,Noun,Conj,Adv,Prep,Noun} # We live far from the centre but close to the metro.
Мэр обещал построить новую детскую площадку. {Noun,Vb,Vb,Adj,Adj,Noun} # The mayor promised to build a new playground.
Ночью улицы освещают яркие фонари. {Adv,Noun,Vb,Adj,Noun} # At night bright lamps light the streets.
Библиотека работает дольше, чем городской музей. {Noun,Vb,Adv,Conj,Adj,Noun} # The library is open longer than the city museum.
Автобус номер пять идёт прямо до больницы. {Noun,Noun,Val,Vb,Adv,Prep,Noun} # Bus number five goes straight to the hospital.

# leisure, sport and culture
По выходным мы катаемся на лыжах в зимнем лесу. {Prep,Noun,Noun,Vb,Prep,Noun,Prep,Adj,Noun} # On weekends we go skiing in the winter forest.
Он с детства увлекается рыбалкой и охотой. {Noun,Prep,Noun,Vb,Noun,Conj,Noun} # He has been keen on fishing and hunting since childhood.
Сестра красиво играет на скрипке и поёт в хоре. {Noun,Adv,Vb,Prep,Noun,Conj,Vb,Prep,Noun} # My sister plays the violin beautifully and sings in a choir.
Вчера вечером мы смотрели интересный документальный фильм. {Date,Adv,Noun,Vb,Adj,Adj,Noun} # Last night we watched an interesting documentary.
Наша команда выиграла важный матч у сильного соперника. {Poss,Noun,Vb,Adj,Noun,Prep,Adj,Noun} # Our team won an important match against a strong opponent.
Я люблю читать толстые исторические романы перед сном. {Noun,Vb,Vb,Adj,Adj,Noun,Prep,Noun} # I like to read thick historical novels before bed.
Дети построили высокую снежную крепость во дворе. {Noun,Vb,Adj,Adj,Noun,Prep,Noun} # The children built a tall snow fort in the yard.
Художник нарисовал портрет молодой женщины в шляпе. {Noun,Vb,Noun,Adj,Noun,Prep,Noun} # The artist painted a portrait of a young woman in a hat.
Летом мы часто жарим шашлык на даче у друзей. {Adv,Noun,Adv,Vb,Noun,Prep,Noun,Prep,Noun} # In summer we often grill kebabs at our friends' dacha.
Она хочет научиться танцевать вальс до свадьбы. {Noun,Vb,Vb,Vb,Noun,Prep,Noun} # She wants to learn to dance the waltz before the wedding.
Мальчики до темноты гоняли мяч на школьном стадионе. {Noun,Prep,Noun,Vb,Noun,Prep,Adj,Noun} # The boys kicked a ball around the school stadium until dark.
Дедушка научил меня играть в шахматы. {Noun,Vb,Noun,Vb,Prep,Noun} # Grandpa taught me to play chess.
Мы купили билеты на концерт известной певицы. {Noun,Vb,Noun,Prep,Noun,Adj,Noun} # We bought tickets to a famous singer's concert.
Когда идёт дождь, я вяжу тёплые носки. {Conj,Vb,Noun,Noun,Vb,Adj,Noun} # When it rains, I knit warm socks.
Он бегает быстрее всех в нашей команде. {Noun,Vb,Adv,Noun,Prep,Poss,Noun} # He runs faster than everyone on our team.
Подруги долго гуляли по вечернему городу и разговаривали. {Noun,Adv,Vb,Prep,Adj,Noun,Conj,Vb} # The friends walked around the evening city for a long time and talked.
Я сфотографировал красивый закат над спокойным морем. {Noun,Vb,Adj,Noun,Prep,Adj,Noun} # I photographed a beautiful sunset over the calm sea.
Папа собирает редкие монеты разных стран. {Noun,Vb,Adj,Noun,Adj,Noun} # Dad collects rare coins from different countries.
В воскресенье мы пойдём в театр на новый спектакль. {Prep,Date,Noun,Vb,Prep,Noun,Prep,Adj,Noun} # On Sunday we will go to the theatre to see a new play.
Книга, которую ты мне дал, оказалась очень интересной. {Noun,Noun,Noun,Noun,Vb,Vb,Adv,Adj} # The book you gave me turned out to be very interesting.

# negation
Я не смог открыть дверь старым ключом. {Noun,Negative,Vb,Vb,Noun,Adj,Noun} # I could not open the door with the old key.
Она никогда не пьёт крепкий кофе после ужина. {Noun,Adv,Negative,Vb,Adj,Noun,Prep,Noun} # She never drinks strong coffee after dinner.
Мы не успели на последний автобус до вокзала. {Noun,Negative,Vb,Prep,Adj,Noun,Prep,Noun} # We missed the last bus to the station.
У нас нет свободного времени на этой неделе. {Prep,Noun,Negative,Adj,Noun,Prep,Det,Noun} # We have no free time this week.
Он не хочет говорить о своей прежней работе. {Noun,Negative,Vb,Vb,Prep,Poss,Adj,Noun} # He does not want to talk about his previous job.
Дети не должны играть возле проезжей дороги. {Noun,Negative,Vb,Vb,Prep,Adj,Noun} # Children must not play near the roadway.
Я ничего не знаю о новом соседе. {Noun,Noun,Negative,Vb,Prep,Adj,Noun} # I know nothing about the new neighbour.

# questions
Почему ты не позвонил мне вчера вечером? {QuestionWord,Noun,Negative,Vb,Noun,Date,Adv} # Why did you not call me last night?
Когда начинается утренний сеанс в кинотеатре? {QuestionWord,Vb,Adj,Noun,Prep,Noun} # When does the morning showing at the cinema start?
Сколько стоит билет на скорый поезд до Казани? {QuestionWord,Vb,Noun,Prep,Adj,Noun,Prep,Noun} # How much is a ticket for the express train to Kazan?
Кто оставил мокрый зонт в коридоре? {QuestionWord,Vb,Adj,Noun,Prep,Noun} # Who left a wet umbrella in the hallway?
Куда вы положили мои чистые рубашки? {QuestionWord,Noun,Vb,Poss,Adj,Noun} # Where did you put my clean shirts?
Что ты хочешь приготовить на праздничный ужин? {QuestionWord,Noun,Vb,Vb,Prep,Adj,Noun} # What do you want to cook for the festive dinner?

# requests
Положи, пожалуйста, чистые тарелки на верхнюю полку. {Vb,Expr,Adj,Noun,Prep,Adj,Noun} # Please put the clean plates on the top shelf.
Не забудь закрыть окно перед уходом. {Negative,Vb,Vb,Noun,Prep,Noun} # Do not forget to close the window before leaving.
Принеси мне стакан холодной воды из кухни. {Vb,Noun,Noun,Adj,Noun,Prep,Noun} # Bring me a glass of cold water from the kitchen.
Напишите своё имя и адрес в этой анкете. {Vb,Poss,Noun,Conj,Noun,Prep,Det,Noun} # Write your name and address on this form.
Подождите меня у входа в главное здание. {Vb,Noun,Prep,Noun,Prep,Adj,Noun} # Wait for me at the entrance to the main building.

# future and subordinate clauses
Завтра мы будем красить забор зелёной краской. {Date,Noun,Vb,Vb,Noun,Adj,Noun} # Tomorrow we will paint the fence with green paint.
Через неделю она переедет в новую квартиру. {Prep,Noun,Noun,Vb,Prep,Adj,Noun} # In a week she will move into a new apartment.
Летом мой брат поступит в медицинский институт. {Adv,Poss,Noun,Vb,Prep,Adj,Noun} # In summer my brother will enter medical school.
Я обязательно напишу тебе длинное письмо из отпуска. {Noun,Adv,Vb,Noun,Adj,Noun,Prep,Noun} # I will definitely write you a long letter from my holiday.
Если пойдёт снег, мы останемся дома. {Conj,Vb,Noun,Noun,Vb,Adv} # If it snows, we will stay home.
Он сказал, что вернётся поздно вечером. {Noun,Vb,Conj,Vb,Adv,Adv} # He said that he would come back late in the evening.
Я думаю, что этот фильм понравится твоим родителям. {Noun,Vb,Conj,Det,Noun,Vb,Poss,Noun} # I think your parents will like this film.
Мы надеемся, что погода будет хорошей в выходные. {Noun,Vb,Conj,Noun,Vb,Adj,Prep,Noun} # We hope the weather will be good at the weekend.
Она улыбнулась, когда увидела старого друга. {Noun,Vb,Conj,Vb,Adj,Noun} # She smiled when she saw an old friend.

# ===== level 2: slightly longer sentences =====

# shopping and money
На распродаже можно купить хорошие вещи дешевле. {Prep,Noun,Vb,Vb,Adj,Noun,Adv} # At a sale you can buy good things for less.
`

test('tagger-spec:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
