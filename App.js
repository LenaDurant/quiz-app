import React, { useState, useEffect } from 'react';
import { View, Button, StyleSheet, Text, ScrollView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ButtonGroup } from '@rneui/themed';

const Stack = createNativeStackNavigator();

const quizBank = [
  {
    "prompt": "Which Non-Dairy Milk is lowest in sugar?",
  "type": "multiple-choice",
  "choices": [
    "Almond Milk",
    "Oat Milk",
    "Rice Milk",
    "Soy Milk",
  ],
  "correct": 0
},
  {
    "prompt": "Which salad leaves are high in nutrients?",
  "type": "multiple-answer",
  "choices": [
    "Romaine lettuce",
    "Kale",
    "Spinach",
    "Iceburg lettuce",
  ],
  "correct": [0,1,2]
},
  {
  "prompt": "Bacon is a known carcinogen.",
  "type": "true-false",
  "choices": [
    "True",
    "False",
  ],
  "correct": 0
},
  {
    "prompt": "Which Vegetarian option has the most protein?",
  "type": "multiple-choice",
  "choices": [
    "Cottage Cheese",
    "Greek Yogurt",
    "Lentils",
    "Edamame",
  ],
  "correct": 3
  },
]

export const Question = ({route, navigation}) => {
  const {bank, index, answers} = route.params;
  const question = bank[index];
  const [selected, setSelected] = useState(null);
  const [selectedMulti, setSelectedMulti] = useState([]);
  // const [selectedIndexes, setSelectedIndexes] = useState([]);
  useEffect(() => {
    // setSelectedIndexes(
      if (question.type === "multiple-answer") {
        setSelectedMulti([]);
       } else {
        setSelected(null);
       }
}, [index]);

  // const handleSelect = (selected) => {
  //   if (question.type === "multiple-answer") {
  //     let updated = [...selectedIndexes];
  //       if (updated.includes(selected)) {
  //         updated = updated.filter(i => i !== selected);
  //       } else {
  //         updated.push(selected);
  //       }
  //       setSelectedIndexes(updated);
  //     } else {
  //       setSelectedIndexes(selected);
  //     }
  // };
  const goNext = () => {
    const cleanAnswers = Array.isArray(answers)
    ? answers.map(a =>
      Array.isArray(a) ? [...a].flat() : a
    )
    : [];

    cleanAnswers[index] =
     question.type === "multiple-answer" ? selectedMulti: selected;
     console.log ("CLEAN ANSWERS:", cleanAnswers);

    if (index + 1 < bank.length) {
      navigation.replace("Question", {
        bank,
        index: index + 1,
        answers: cleanAnswers
      });
    } else {
      navigation.replace("Summary", {
        bank,
        answers: cleanAnswers
      });
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.prompt}</Text>
      <ButtonGroup
        testID="choices"
        buttons={question.choices}
        vertical
        selectMultiple={question.type === "multiple-answer"}
        selectedIndex={
          question.type !== "multiple-answer" 
          ? selected : undefined}  
        selectedIndexes={
          question.type === "multiple-answer" ? selectedMulti: undefined}
        onPress={(value) => {
          // console.log("Pressed:", value);

          if (question.type === "multiple-answer") {
            setSelectedMulti((prev) => {
              const isSelected = prev.includes(value);
              if (isSelected){
              // if (prev.includes(value)) {
                return prev.filter(i => i !== value);
            }
            if (prev.length >= question.correct.length) {
              return prev;
            }
              return [...prev, value];
            });
          } else {
            setSelected(value);
          }
        }} />
        <Button
          title="Next"
          testID="next-question"
          onPress={() => {
            const finalAnswer =
              question.type === "multiple-answer"
                ? selectedMulti
                : selected;
            
           console.log("Selected:", finalAnswer);
            // console.log(
            //   "Selected:", 
            //   question.type === "multiple-answer" ? selectedMulti : selected);
            //   console.log("FINAL ANSWER for Q index", index, ":", finalAnswer);
            goNext();
          }}
          disabled={
            question.type === "multiple-answer" 
            ? selectedMulti.length === 0 
            : selected === null
          } />
    </View>
  );
}

export const Summary = ({route}) => {
  const {bank, answers} = route.params;
  let score = 0;

  const isCorrect = (q, userAnswer) =>  {
    if (Array.isArray(q.correct)) {
      const user = Array.isArray(userAnswer) ? [...userAnswer].map(Number).sort() : [];
      const correct = [...q.correct].map(Number).sort();

      return (
        user.length === correct.length &&
        user.every((val, i) => val === correct[i])
      );
      } else {
        return Number(q.correct) === Number(userAnswer);
      }
  };
  bank.forEach((q, i) => {
    if (isCorrect(q, answers[i])) score ++;
  });

  return (
    <ScrollView style={styles.container}>
      <Text testID="total" style={styles.score}>
        Score: {score} / {bank.length}
      </Text>
      {bank.map((q, i) => {
        const userAnswer = answers[i];
        return (
          <View key={i} style={styles.questionBlock}>
            <Text style={styles.prompt}>{q.prompt}</Text>

            {q.choices.map((choice, idx) => {
              const correct = Array.isArray(q.correct) ? q.correct.includes(idx) : q.correct === idx;
              const chosen = Array.isArray(userAnswer) ? userAnswer.includes(idx) : userAnswer === idx;

              let style = {};
              if (correct && chosen) {
                style = { color: 'green', fontWeight: 'bold' };
              } else if (!correct && chosen) {
                style = { color: 'red', textDecorationLine: 'line-through' };
              } else if (correct && !chosen) {
                style = { color: 'purple' };
              }
              return (
                <Text key={idx} style={style}>
                  {choice}
                </Text>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
};

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="Question"
          component={Question}
          // {(props) => (
          //   <Question 
          //     {...props}
              initialParams={{
                bank: quizBank,
                index: 0,
                answers: []
            }}
          />
        <Stack.Screen name="Summary" component={Summary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff'
    // alignItems: 'center',
    // justifyContent: 'center'
  },
  prompt: {
    fontSize: 30,
    marginBottom: 25
  },
  score: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 25
  },
  questionBlock: {
    marginBottom: 25
  },
  bold: {
    fontWeight: 'bold'
  },
  strike: {
    textDecorationLine: 'line-through',
    color: 'red'
  }
});
