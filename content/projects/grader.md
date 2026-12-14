---
title: AI 智能作业批改器
titleEn: AI homework grader
summary: 识别手写作业，按题库细则逐项给分，给学生提供针对错因的复习建议。
summaryEn: Reads handwritten work, applies a rubric and suggests what to review next.
cover: grader.svg
video: grader.mp4
poster: grader-demo.webp
chapters:
  - { at: 39, title: 教师批改, titleEn: Grading }
  - { at: 142, title: 学生自查, titleEn: Self-check }
  - { at: 171, title: 工作流程, titleEn: Workflow }
order: 1
experiment: feedback
role: 独立开发
roleEn: Solo developer
cv: 在校内智能体平台上独立搭建批改流程，将手写作业与题库和评分细则对应。匹配到题目时按细则逐项给分，未匹配时暂缓打分。
cvEn: Built a grading workflow on UIBE’s AI agent platform. Matched handwriting to question-specific rubrics and withheld scores when no match was found.
cvTagsEn: [Solo project, OCR, AI]
cvExtra: 以高数作业的两次提交对照评分依据，用英语语法练习展示从识别错因到针对性复习的过程。
cvExtraEn: Demonstrated the grading logic with two calculus submissions and specific feedback with an English grammar exercise.
tags: [OCR, AI, 智能体, 教育]
post: ai-feedback
---

同一张作业照片，老师需要看每一步的评分依据，学生更关心自己在哪一步出了错。这个项目把两种需求放进同一个入口。老师先上传题目和评分标准，系统用 OCR 识别作业照片中的解题过程。

## 我负责的部分

选题时我和别人讨论过。确定方向后，我在学校提供的智能体平台上独立搭建了批改器，从整理题库和评分细则、设计批改流程，到验证两种使用模式和制作演示视频，都由我完成。

## 给老师的批改视图

演示里，同一道高数题提交了两次。第一次，作业里的题号和题库没有对上，系统只给了参考解法，暂缓评分。第二次，题号对上了，系统才拿出对应的评分细则，把学生的解答和每个得分点逐项对照。

这里有两个需要分开的判断。照片上的字有没有读对？这份作业有没有匹配到正确的题目？即便每个符号都识别对了，用错评分标准也会得出错误的分数。

## 给学生的自查视图

视频里的英语练习一次提交了八道题。有一道关系代词题，先行词指物，学生却用了指人的关系代词。看到这条反馈以后，可以回到原句先圈出先行词，再检查自己的选择。

我还在尝试把反馈写得更短，让学生一眼找到需要修改的地方。

<!-- en -->

A teacher looking at a photograph of a homework assignment needs to see how each step earns credit. The student wants to find the step that went wrong. I built two views around that same photograph. The teacher supplies the questions and grading criteria, and the system uses optical character recognition (OCR) to read the handwritten work.

## My contribution

I discussed the choice of topic with others, then built the grader independently on my university’s AI agent platform. I organized the question bank and rubrics, designed the grading workflow, tested both views and recorded the demonstration.

## Grading a submission

The video shows two submissions of the same calculus problem. In the first, the problem number did not match the question bank. The grader provided a sample solution and withheld the score. The second submission matched, so the grader compared the work with each item in the rubric.

These are two separate checks. Did the system read the symbols correctly? Did it retrieve the right question? Even perfect recognition can lead to a wrong score if the system uses the wrong rubric.

## Helping a student review

In the English exercise, the student submitted eight answers together. In one sentence, they chose a relative pronoun for a person even though its antecedent was a thing. The student can go back to the sentence, circle the antecedent and check the choice again.

I’m working on shorter feedback that helps students spot the part to revise at a glance.
