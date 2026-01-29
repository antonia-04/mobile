import React, { useState, useEffect } from 'react';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, IonLabel, IonButton, IonList } from '@ionic/react';
import { Question } from '../core';

interface Props {
    question: Question;
    onAnswer: (optionIndex: number) => void;
    onTimeout: () => void; // callback cand trec 5 secunde
}

const QuizCard: React.FC<Props> = ({ question, onAnswer, onTimeout }) => {
    const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

     // timer de 5 secunde care se reseteaza la fiecare intrebare noua [cite: 16]
    useEffect(() => {
        // resetam selectia cand se schimba intrebarea
        setSelectedIdx(null);

        const timer = setTimeout(() => {
            console.log('Time expired for question', question.id);
            onTimeout(); // trece automat la urmatoarea
        }, 5000);

        return () => clearTimeout(timer); // curatam timerul daca userul raspunde manual
    }, [question, onTimeout]);

    const handleNext = () => {
        if (selectedIdx !== null) {
            onAnswer(selectedIdx);
        } else {
            onTimeout(); // daca da next fara sa selecteze, consideram skip
        }
    };

    return (
        <IonCard>
            <IonCardHeader>
                <IonCardTitle>{question.text}</IonCardTitle>
            </IonCardHeader>

            <IonCardContent>
                <IonList>
                    {question.options.map((opt, idx) => (
                        <IonItem
                            key={idx}
                            button
                            onClick={() => setSelectedIdx(idx)}
                         // highlight la selectie [cite: 15]
                        color={selectedIdx === idx ? 'primary' : ''}
                        >
                        <IonLabel>{opt}</IonLabel>
                        </IonItem>
                        ))}
                </IonList>

                <IonButton expand="block" onClick={handleNext} style={{ marginTop: '20px' }}>
                    Next
                </IonButton>
            </IonCardContent>
        </IonCard>
    );
};

export default QuizCard;