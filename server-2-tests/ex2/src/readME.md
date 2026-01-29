# Teste

Pentru a evalua participanții la un curs, un profesor a proiectat un sistem client–server.
Serverul furnizează o listă de întrebări, fiecare întrebare având următoarele proprietăți:

* `id` – întreg
* `text` – string
* `options` – o listă de răspunsuri/opțiuni posibile
* `indexCorrectOption` – întreg

Dezvoltați o aplicație mobilă (client) după cum urmează.


## Cerințe

### 1.

Primul ecran permite participantului să se înregistreze, prin introducerea unui id primit de la profesor
(de exemplu `p1`). Id-ul este trimis către server prin:

```
POST /auth
```

incluzând `{ id }` în corpul cererii.
Serverul răspunde cu `{ questionIds }`, un array de id-uri de întrebări.



### 2.

Imediat după autentificarea cu succes (`/auth`), clientul va descărca întrebările.
Clientul va apela în mod repetat:

```
GET /question/:id
```

pentru fiecare element din `questionIds` primit de la server.
Clientul va afișa progresul descărcării:

```
Downloading m/n
```

unde `m` este numărul de întrebări descărcate, iar `n` este numărul total de întrebări.



### 3.

După finalizarea pasului 2, clientul va comuta automat către al doilea ecran.
Dacă aplicația nu reușește să descarce toate întrebările, un buton **retry** va permite participantului
să reia procesul de descărcare.



### 4.

La pornirea aplicației, dacă pasul 2 a fost finalizat anterior, aplicația va comuta direct către al doilea ecran.



### 5.

Al doilea ecran permite participantului să răspundă la întrebări, una câte una.
Ecranul afișează:

```
Questions m/n
```

unde `m` este numărul de întrebări la care s-a răspuns, iar `n` este numărul total de întrebări.
De asemenea, afișează:

```
Correct answers: k / l
```

unde `k` reprezintă numărul de răspunsuri corecte, iar `l` numărul de întrebări la care participantul a răspuns.



### 6.

În contextul celui de-al doilea ecran, pentru a răspunde la întrebarea curentă, participantul selectează o opțiune
(aplicația va evidenția selecția realizată) și apasă butonul **next**.



### 7.

Dacă participantul nu apasă butonul **next** într-un interval de 5 secunde, aplicația va trece automat
la următoarea întrebare.



### 8.

Aplicația persistă local întrebările și răspunsurile.



### 9.

Aplicația primește notificări de la server referitoare la întrebări noi (prin ws).


