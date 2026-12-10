FROM eclipse-temurin:17-jdk

WORKDIR /app/server/src

COPY server/src/ .

RUN javac -d out *.java

CMD ["sh", "-c", "java -cp out SeatQuestServer"]
