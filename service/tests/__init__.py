from circleai import objectives

# the tests read as many projects as they like; tests.test_read_budget brings its own budget and clock
objectives.BASE_READS = objectives.ReadBudget(rate=10**9)
