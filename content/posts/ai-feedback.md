---
cover: ai-feedback.webp
title: "AI 说这一步错了，先核对什么？"
titleEn: When an AI grader flags a mistake
summaryEn: A pair of parentheses can tell us whether to check the handwriting recognition, the reasoning or the feedback.
experiment: feedback
date: 2026-12-12
summary: "一道含括号的一元一次方程，能帮我们分清手写识别出错、推理出错和反馈不够具体这三种情况。"
tags: ["人工智能", "教育", "OCR"]
order: 3
---

假设作业批改器给出一句评语，「第二行移项时符号出错，请注意正负号。」听起来很具体。可要是第二行根本没有移项，学生应该从哪里改起？

## 先把照片和识别结果并排放

拿一道手写方程做例子。左边是纸上写的式子，右边模拟文字识别漏掉一对括号的情况。

| 行号 | 纸上原式 | 识别结果 |
| --- | --- | --- |
| 1 | $-(x-2)=3$ | $-x-2=3$ |
| 2 | $-x+2=3$ | $-x+2=3$ |
| 3 | $-x=1$ | $-x=1$ |
| 4 | $x=-1$ | $x=-1$ |

只看右边，第一行的 $-2$ 到了第二行突然变成 $+2$，确实有问题。回到纸上，第二行做的是去括号，括号前的负号乘进去，两个符号都应该变。学生写对了。

这种情况下，界面上最有用的操作是让人点开第一行的原图，修正识别结果，再重新检查后面的推理。把同一份识别文本多送给模型几次，依然看不到那对括号。

## 让反馈经得起代入

把最后一行的 $x=-1$ 代回纸上原式，左边得到 $-(-1-2)=3$。代回识别出来的第一行，却得到 $-(-1)-2=-1$。这两次计算把问题缩小到了第一行。

代入可以验证一个答案是否满足原式，却无法保证中间每一步都成立。比如解 $x^2=x$ 时，两边直接除以 $x$，得到的 $x=1$ 能通过代入，另一个解 $x=0$ 却丢了。

## 一条有用的提示该写什么

对上面这道漏解的题，可以把评语写成一句能马上动手验证的提示。

> 从第一行到第二行，你把两边都除以了 $x$。先试试把 $x=0$ 代回第一行，看看还需要单独讨论哪种情况。

检查一条批改意见时，我会按顺序问三个问题。它读到的式子和纸上一样吗？它指出了哪两行之间的哪一个操作？读完提示，学生能在草稿纸上做一次具体的检查吗？

<!-- en -->

Suppose a homework grader says, “You made a sign error when moving a term in line two. Watch your plus and minus signs.” That sounds specific. What should the student fix if they never moved a term in line two?

## Compare the photograph with the transcript

Take a handwritten equation. The middle column shows what the student wrote. The last column simulates OCR missing a pair of parentheses.

| Line | On paper | OCR result |
| --- | --- | --- |
| 1 | $-(x-2)=3$ | $-x-2=3$ |
| 2 | $-x+2=3$ | $-x+2=3$ |
| 3 | $-x=1$ | $-x=1$ |
| 4 | $x=-1$ | $x=-1$ |

Reading just the last column, the jump from $-2$ to $+2$ looks suspicious. On paper, the student distributed the minus sign across both terms in parentheses. Both signs should change. The student was right.

It would help to be able to open the photograph at line one, correct the transcript and check the remaining steps again. Sending the same transcript back to the model can never show it the missing parentheses.

## Test the feedback by substitution

Substitute the final answer, $x=-1$, into the original equation. The left side becomes $-(-1-2)=3$. In the OCR version, it becomes $-(-1)-2=-1$. These two calculations narrow the problem down to the first line.

Substitution checks whether an answer satisfies the equation. It cannot check every step of the reasoning. For instance, dividing both sides of $x^2=x$ by $x$ gives $x=1$. That solution passes the check, but we lost $x=0$.

## Give the student something to try

For the missing solution above, I would give the student a small test they can do right away.

> Between lines one and two, you divided both sides by $x$. Try putting $x=0$ back into line one. Which case do you need to consider separately?

I ask three questions when I review a comment. Did the grader read the same equation I see on paper? Can it name the operation and the two lines involved? Can the student act on the hint with a pencil and a piece of paper?
