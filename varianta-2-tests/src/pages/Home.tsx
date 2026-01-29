import React, { useMemo } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonBadge } from '@ionic/react';
import { useMyContext } from '../context/MyContext';
import LoginScreen from '../components/LoginScreen';
import ProgressScreen from '../components/ProgressScreen';
import QuizCard from '../components/QuizCard';

const Home: React.FC = () => {
    const {
        token,
        questions,
        answers,
        isDownloading,
        downloadProgress,
        submitAnswer,
        connected
    } = useMyContext();

     // calculam statistici pentru afisare [cite: 14]
    const stats = useMemo(() => {
        const answeredCount = Object.keys(answers).length;
        let correctCount = 0;

        // verificam cate raspunsuri sunt corecte
        Object.entries(answers).forEach(([qId, selectedOptIdx]) => {
            const q = questions.find(quest => quest.id === Number(qId));
            if (q && q.indexCorrectOption === selectedOptIdx) {
                correctCount++;
            }
        });

        return { answeredCount, correctCount };
    }, [questions, answers]);

     // determinam intrebarea curenta (prima la care nu s-a raspuns) [cite: 12]
    // asta asigura afisarea "one by one"
    const currentQuestion = useMemo(() => {
        return questions.find(q => answers[q.id] === undefined);
    }, [questions, answers]);

    // Logica de decizie a ecranului (Wizard)
    let content;

    if (!token) {
        // 1. Daca nu suntem logati -> Login Screen
        content = <LoginScreen />;
    } else if (isDownloading || (questions.length < downloadProgress.total && downloadProgress.total > 0)) {
        // 2. Daca descarcam (sau avem eroare si nu am terminat) -> Progress Screen
        content = <ProgressScreen />;
    } else if (currentQuestion) {
         // 3. Daca avem intrebari neraspunse -> Quiz Screen [cite: 11]
        content = (
            <>
                <div className="ion-padding">
                     {/* Statistici cerute [cite: 13, 14] */}
                    <p>Questions {stats.answeredCount} / {questions.length}</p>
                    <p>Correct answers: {stats.correctCount} / {stats.answeredCount}</p>
                </div>

                <QuizCard
                    question={currentQuestion}
                    onAnswer={(optIdx) => submitAnswer(currentQuestion.id, optIdx)}
                    onTimeout={() => {
                        // daca expira timpul, marcam ca raspuns gresit (sau null) ca sa trecem mai departe
                        // aici punem -1 ca sa stim ca a fost skip/timeout
                        submitAnswer(currentQuestion.id, -1);
                    }}
                />
            </>
        );
    } else {
        // 4. Ecran Final (cand s-au terminat toate intrebarile)
        content = (
            <div className="ion-padding ion-text-center">
                <h2>Quiz Completed! 🎉</h2>
                <p>Final Score: {stats.correctCount} / {questions.length}</p>
            </div>
        );
    }

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>Tests App</IonTitle>
                    <IonBadge slot="end" color={connected ? 'success' : 'medium'} style={{marginRight: '10px'}}>
                        {connected ? 'WS Online' : 'Offline'}
                    </IonBadge>
                </IonToolbar>
            </IonHeader>
            <IonContent fullscreen>
                {content}
            </IonContent>
        </IonPage>
    );
};

export default Home;