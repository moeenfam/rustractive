#[test] fn handles_multiples_of_3() { assert_eq!(fizzbuzz(9), "Fizz"); }
#[test] fn handles_multiples_of_5() { assert_eq!(fizzbuzz(20), "Buzz"); }
#[test] fn handles_multiples_of_both() { assert_eq!(fizzbuzz(45), "FizzBuzz"); }
#[test] fn returns_other_numbers_as_text() { assert_eq!(fizzbuzz(7), "7"); }
