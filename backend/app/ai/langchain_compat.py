try:
    from langchain_classic.chains import LLMChain
    from langchain_classic.memory import ConversationBufferMemory
except ModuleNotFoundError:
    from langchain.chains import LLMChain
    from langchain.memory import ConversationBufferMemory
