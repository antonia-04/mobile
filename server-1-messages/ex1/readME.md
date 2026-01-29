# Mesaje

Implementați un sistem client–server după cum urmează.
Serverul oferă o resursă API REST **Message**.

Un mesaj are următoarele proprietăți:

* `id` – număr
* `text` – string
* `read` – flag boolean care indică dacă mesajul a fost citit sau nu
* `sender` – string care reprezintă numele utilizatorului care a trimis mesajul
* `created` – număr care reprezintă data la care mesajul a fost creat

Scrieți o aplicație mobilă (client) care oferă următoarele funcționalități.


## Cerințe

### 1.

Când aplicația pornește, lista de mesaje este preluată de la server, prin

```
GET /message
```

Aplicația afișează lista utilizatorilor care au trimis mesaje.



### 2.

Dacă există mesaje necitite primite de la anumiți utilizatori, acești utilizatori vor fi prezentați primii în listă, sortați descrescător după data ultimului mesaj necitit.


### 3.

Pentru fiecare utilizator, aplicația afișează numărul de mesaje necitite folosind formatul:

```
user [unread count]
```



### 4.

Când un utilizator este selectat, aplicația afișează mesajele primite de la acel utilizator (pe același ecran), sortate după proprietatea `created`.



### 5.

Când un mesaj necitit este afișat în listă (4), mesajul este afișat cu text îngroșat (bold) timp de o secundă pentru a indica vizual faptul că acesta este un mesaj nou pe care utilizatorul tocmai îl citește.



### 6.

Când utilizatorul navighează prin mesaje, pentru fiecare mesaj necitit afișat în lista de mesaje, aplicația trimite către server faptul că utilizatorul tocmai a citit acel mesaj prin:

```
PUT /message/:id
```

incluzând proprietățile mesajului în corpul cererii.
De asemenea, lista utilizatorilor va fi actualizată, afișând numărul de mesaje necitite pentru utilizatorul selectat.


### 7.

Aplicația primește notificări de la server referitoare la mesajele noi primite (prin ws).


### 8.

Aplicația persistă local mesajele și starea mesajelor citite.



### 9.

Dacă dispozitivul nu se poate conecta la server la pasul (6), aplicația va reîncerca automat operația `PUT`.


